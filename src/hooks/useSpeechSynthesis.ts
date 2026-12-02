'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Text-to-speech with an Indian-language preference order:
 *   1. Sarvam Bulbul via /api/tts (natural Hindi voice) — only if the server has a key
 *   2. Browser SpeechSynthesis with a real hi-IN / en-IN voice (offline on most Android phones)
 *   3. Silent — the text is always on screen anyway
 */
export type TtsEngine = 'sarvam' | 'browser' | 'none';

/** Novelty / robotic system voices that should never read medical guidance. */
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley)\b/i;

/** Higher = more natural. Neural/"Natural" (Edge, Windows) > Google network voices > Apple Premium/Enhanced/Siri > the rest. */
export function voiceQuality(v: SpeechSynthesisVoice): number {
  if (NOVELTY.test(v.name)) return -1;
  if (/natural|neural|online/i.test(v.name)) return 4;
  if (/google/i.test(v.name)) return 3;
  if (/premium|enhanced|siri/i.test(v.name)) return 2;
  return 1;
}

const norm = (l: string) => l.replace('_', '-').toLowerCase();

/** Voices that can read `lang`, best first. English falls back en-IN → en-GB → en-US. */
export function voicesForLang(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice[] {
  const base = lang.split('-')[0];
  const order = base === 'en' ? [norm(lang), 'en-gb', 'en-us', 'en-au'] : [norm(lang)];
  const rank = (v: SpeechSynthesisVoice) => {
    const i = order.indexOf(norm(v.lang));
    return (i === -1 ? order.length : i) * 10 - voiceQuality(v);
  };
  return voices
    .filter((v) => norm(v.lang).startsWith(base) && voiceQuality(v) >= 0)
    .sort((a, b) => rank(a) - rank(b));
}

const CHOSEN_KEY = 'sd-voice';
function chosenVoices(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(CHOSEN_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const list = voicesForLang(voices, lang);
  const chosen = typeof window !== 'undefined' ? chosenVoices()[lang] : undefined;
  return list.find((v) => v.name === chosen) ?? list[0] ?? null;
}

/** Chrome cuts utterances after ~15 s — speak sentence by sentence. */
function chunk(text: string): string[] {
  return text
    .split(/(?<=[।.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .flatMap((s) => (s.length > 220 ? s.match(/.{1,200}(\s|$)/g) ?? [s] : [s]));
}

export function useSpeechSynthesis(serverTts: boolean) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const serverFailed = useRef(false);
  /** Bumped on every speak/stop so a cancelled utterance never fires its onEnd. */
  const token = useRef(0);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [supported]);

  const stop = useCallback(() => {
    token.current += 1;
    if (supported) window.speechSynthesis.cancel();
    audioRef.current?.pause();
    audioRef.current = null;
    setSpeaking(false);
  }, [supported]);

  const speakBrowser = useCallback(
    (text: string, lang: string, done: () => void): boolean => {
      if (!supported) return false;
      const voice = pickVoice(voices, lang);
      // Indian-language text with no matching voice would be gibberish in an English voice — stay silent instead.
      if (!voice && !lang.startsWith('en') && voices.length > 0) return false;
      const parts = chunk(text);
      parts.forEach((part, i) => {
        const u = new SpeechSynthesisUtterance(part);
        u.lang = lang;
        if (voice) u.voice = voice;
        // natural voices sound best near normal speed; basic ones need a little slowing down
        u.rate = voice && voiceQuality(voice) >= 3 ? 0.98 : 0.9;
        u.pitch = 1;
        if (i === 0) u.onstart = () => setSpeaking(true);
        if (i === parts.length - 1) {
          u.onend = () => {
            setSpeaking(false);
            done();
          };
          u.onerror = () => setSpeaking(false);
        }
        window.speechSynthesis.speak(u);
      });
      return true;
    },
    [supported, voices],
  );

  /**
   * Speak `text`; `onEnd` fires once it has finished (or straight away if we stay silent),
   * never if it was interrupted — the conversation uses it to reopen the mic hands-free.
   */
  const speak = useCallback(
    async (text: string, lang: string, onEnd?: () => void): Promise<TtsEngine> => {
      stop();
      const mine = token.current;
      let finished = false;
      const done = () => {
        if (finished || token.current !== mine) return;
        finished = true;
        clearTimeout(watchdog);
        onEnd?.();
      };
      // Some browsers never fire `end` (stalled engine, background tab). Don't let the conversation hang on that.
      const watchdog = setTimeout(done, Math.min(30000, 2500 + text.length * 90));
      if (!text) {
        done();
        return 'none';
      }
      if (serverTts && !serverFailed.current) {
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, lang }),
          });
          if (res.ok) {
            const url = URL.createObjectURL(await res.blob());
            const audio = new Audio(url);
            audioRef.current = audio;
            audio.onplay = () => setSpeaking(true);
            audio.onended = () => {
              setSpeaking(false);
              URL.revokeObjectURL(url);
              done();
            };
            await audio.play();
            return 'sarvam';
          }
          if (res.status === 501) serverFailed.current = true;
        } catch {
          /* network / autoplay issue → fall through to browser voice */
        }
      }
      if (speakBrowser(text, lang, done)) return 'browser';
      setTimeout(done, 400); // no voice for this language — text is on screen; carry on
      return 'none';
    },
    [serverTts, speakBrowser, stop],
  );

  /** iPhones only allow speech after a tap: call this inside the tap that starts a conversation. */
  const unlock = useCallback(() => {
    if (!supported) return;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    } catch {
      /* nothing to unlock */
    }
  }, [supported]);

  const [, setChoiceVersion] = useState(0);
  const voiceFor = useCallback((lang: string) => pickVoice(voices, lang), [voices]);
  const voiceOptions = useCallback((lang: string) => voicesForLang(voices, lang).slice(0, 6), [voices]);
  /** Remember the patient's voice for this language (null = automatic best). */
  const chooseVoice = useCallback((lang: string, name: string | null) => {
    const all = chosenVoices();
    if (name) all[lang] = name;
    else delete all[lang];
    localStorage.setItem(CHOSEN_KEY, JSON.stringify(all));
    setChoiceVersion((n) => n + 1);
  }, []);

  return { speak, stop, unlock, speaking, supported, voiceFor, voiceOptions, chooseVoice, voicesLoaded: voices.length > 0 };
}
