'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnalysisResult, AnalyzeRequest, AnalyzeResponse, Engine, Language } from '@/types';
import type { VoiceCallbacks, VoiceError } from './useVoiceInput';
import { detectRedFlags } from '@/lib/redFlagDetector';
import { heardLine } from '@/lib/fallbackEngine';
import { speakText, SPEECH_LANG, STT_LANG, t, type StringKey } from '@/lib/i18n';
import { followLanguage, META } from '@/lib/languages';

/**
 * The talk-to-SahiDoctor conversation, hands-free:
 *   patient speaks → we read back what we heard + ask one follow-up (aloud) →
 *   the mic reopens by itself when we finish speaking → … → the specialist answer.
 * The reply language follows the patient: if they switch to Hindi, Hinglish or a
 * regional script mid-conversation, we answer (and listen) in that language.
 */
export type ChatPhase = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface ChatTurn {
  id: number;
  role: 'bot' | 'user';
  text: string;
  /** result = specialist card · note = small system line (e.g. language switched) · error = couldn't hear/understand */
  kind?: 'result' | 'note' | 'error';
  result?: AnalysisResult;
}

const MAX_FOLLOW_UPS = 2;
/** After this many misses in a row we stop auto-listening and offer tap-able suggestions. */
const MAX_MISSES = 2;

interface Deps {
  lang: Language;
  setLang: (l: Language) => void;
  analyze: (req: AnalyzeRequest) => Promise<AnalyzeResponse>;
  tts: { speak: (text: string, lang: string, onEnd?: () => void) => unknown; stop: () => void };
  voice: { mode: unknown; start: (lang: string, cb: VoiceCallbacks) => void; stop: () => void; cancel: () => void };
  onEmergency: (text: string) => void;
  onResult: (r: AnalysisResult, engine: Engine) => void;
}

/** Our two standard follow-ups were phrased in the language we asked in — re-ask them in the one the patient switched to. */
function localiseQuestion(q: string | null, from: Language, to: Language): string | null {
  if (!q || from === to) return q;
  if (q === t('askDuration', from)) return t('askDuration', to);
  if (q === t('askSeverity', from)) return t('askSeverity', to);
  return q;
}

export function useConversation({ lang, setLang, analyze, tts, voice, onEmergency, onResult }: Deps) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [phase, setPhase] = useState<ChatPhase>('idle');
  const [handsFree, setHandsFree] = useState(false);

  const langRef = useRef(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const ctx = useRef({ transcript: '', result: null as AnalysisResult | null, followUps: 0, misses: 0 });
  const idRef = useRef(0);
  const push = useCallback((turn: Omit<ChatTurn, 'id'>) => setTurns((prev) => [...prev, { ...turn, id: ++idRef.current }]), []);

  // `listen` and `handle` call each other (the hands-free loop), so reach them through refs.
  const listenRef = useRef<(auto?: boolean) => void>(() => {});
  /** true while the mic was reopened by the hands-free loop rather than by a tap */
  const autoRef = useRef(false);
  const handleRef = useRef<(text: string, viaVoice: boolean) => void>(() => {});

  /** Bot line on screen + aloud; `then` runs when speech ends (e.g. reopen the mic). */
  const reply = useCallback(
    (text: string, speak: string, l: Language, then?: () => void, kind?: ChatTurn['kind']) => {
      push({ role: 'bot', text, kind });
      setPhase('speaking');
      tts.speak(speak, SPEECH_LANG[l], () => {
        setPhase('idle');
        then?.();
      });
    },
    [push, tts],
  );

  const miss = useCallback(
    (key: StringKey, viaVoice: boolean) => {
      const l = langRef.current;
      ctx.current.misses += 1;
      const again = viaVoice && ctx.current.misses < MAX_MISSES;
      reply(t(key, l), speakText(key, l), l, again ? () => listenRef.current(true) : undefined, 'error');
    },
    [reply],
  );

  const onVoiceError = useCallback(
    (err: VoiceError) => {
      const l = langRef.current;
      if (err === 'low-confidence') return miss('noisy', true);
      if (err === 'no-speech') return miss('silence', false);
      setPhase('idle');
      // Some phones only allow the mic from a tap: if the hands-free reopen is refused, just wait for a tap.
      if (err === 'not-allowed' && autoRef.current) return setHandsFree(false);
      const key: StringKey = err === 'not-allowed' ? 'micBlocked' : err === 'network' || err === 'server' ? 'offline' : 'noVoice';
      push({ role: 'bot', text: t(key, l), kind: 'error' });
    },
    [miss, push],
  );

  const listen = useCallback((auto = false) => {
    autoRef.current = auto;
    if (!voice.mode) {
      push({ role: 'bot', text: t('noVoice', langRef.current), kind: 'error' });
      return;
    }
    tts.stop(); // never record our own voice
    setHandsFree(true);
    setPhase('listening');
    voice.start(STT_LANG[langRef.current], {
      onFinal: (text) => handleRef.current(text, true),
      onError: onVoiceError,
    });
  }, [onVoiceError, push, tts, voice]);

  const handle = useCallback(
    async (raw: string, viaVoice: boolean) => {
      const text = raw.trim();
      if (!text) return;
      if (!viaVoice) setHandsFree(false);
      push({ role: 'user', text });

      // Offline red-flag gate runs before anything else, every turn.
      if (detectRedFlags(text).is_emergency) {
        setPhase('idle');
        return onEmergency(text);
      }

      setPhase('thinking');
      const c = ctx.current;
      const transcript = c.result ? `${c.transcript}. ${text}` : text;
      const previous_context = c.result ? { symptoms: c.result.symptoms, duration: c.result.duration, severity: c.result.severity } : undefined;
      let res = await analyze({ transcript, language: langRef.current, previous_context });
      if (!res.ok) return miss('notUnderstood', viaVoice);
      if (res.result.is_emergency) {
        setPhase('idle');
        return onEmergency(text);
      }

      // The language follows the patient.
      const asked = langRef.current;
      const detected = res.result.detected_language;
      const l = followLanguage(text, asked, detected);
      // Switched language: rebuild the answer in the new one (instant on the offline engine) so the card matches the chat.
      if (l !== asked && res.engine === 'rules') {
        const again = await analyze({ transcript, language: l, previous_context });
        if (again.ok && !again.result.is_emergency) res = again;
      }
      if (l !== langRef.current) {
        langRef.current = l;
        setLang(l);
        push({ role: 'bot', kind: 'note', text: META[l].native });
      }

      c.misses = 0;
      c.transcript = transcript;
      c.result = res.result;
      onResult(res.result, res.engine);

      const heard = heardLine(res.result, l);
      const q = c.followUps < MAX_FOLLOW_UPS ? localiseQuestion(res.result.follow_up_question, asked, l) : null;
      if (q) {
        c.followUps += 1;
        const qSpeak = q === t('askDuration', l) ? speakText('askDuration', l) : q === t('askSeverity', l) ? speakText('askSeverity', l) : q;
        return reply(`${heard.text} ${q}`, `${heard.speak} ${qSpeak}`, l, viaVoice ? () => listenRef.current(true) : undefined);
      }

      push({ role: 'bot', text: heard.text });
      push({ role: 'bot', kind: 'result', text: res.result.reason_local, result: res.result });
      setPhase('speaking');
      tts.speak(`${res.result.reason_speak ?? res.result.reason_local} ${speakText('disclaimer', l)}`, SPEECH_LANG[l], () => setPhase('idle'));
    },
    [analyze, miss, onEmergency, onResult, push, reply, setLang, tts],
  );

  useEffect(() => {
    listenRef.current = listen;
    handleRef.current = handle;
  }, [listen, handle]);

  /** Fresh conversation. `listen` opens the mic straight away; `text` sends a first message (typed / demo / quick problem). */
  const start = useCallback(
    (opts: { listen?: boolean; text?: string } = {}) => {
      tts.stop();
      voice.cancel();
      ctx.current = { transcript: '', result: null, followUps: 0, misses: 0 };
      setTurns([{ id: ++idRef.current, role: 'bot', text: t('chatGreeting', langRef.current) }]);
      setPhase('idle');
      setHandsFree(false);
      if (opts.text) handleRef.current(opts.text, false);
      // start the mic synchronously, inside the user's tap — phones only show the permission prompt then
      else if (opts.listen) listenRef.current(false);
    },
    [tts, voice],
  );

  /** Stop the mic now and use what was heard. */
  const finishListening = useCallback(() => voice.stop(), [voice]);

  /** Close: silence everything; the turns stay so reopening shows the same chat. */
  const end = useCallback(() => {
    tts.stop();
    voice.cancel();
    setPhase('idle');
    setHandsFree(false);
  }, [tts, voice]);

  /** Tap while we're talking or listening → stop; otherwise start listening. */
  const toggleMic = useCallback(() => {
    if (phase === 'listening') return voice.stop();
    if (phase === 'speaking') tts.stop();
    listen(false);
  }, [listen, phase, tts, voice]);

  const send = useCallback((text: string) => handleRef.current(text, false), []);

  return { turns, phase, handsFree, start, send, listen, toggleMic, finishListening, end };
}
