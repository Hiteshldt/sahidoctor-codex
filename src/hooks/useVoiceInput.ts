'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Speech-to-text with two engines behind one interface:
 *  - "browser": Web Speech API (Chrome/Edge/Safari). Free, no key, live transcript, hi-IN + en-IN.
 *  - "server" : MediaRecorder + on-device voice-activity detection → POST /api/transcribe
 *               (Sarvam Saarika / self-hosted Whisper / OpenAI / Gemini). Works on Firefox & webviews.
 * If the browser engine hits a network error (it streams audio to Google) we hop to "server".
 */
export type SttMode = 'browser' | 'server';
export type VoiceError = 'not-allowed' | 'no-speech' | 'network' | 'low-confidence' | 'unsupported' | 'server' | 'key-not-set';

export interface VoiceCallbacks {
  onFinal: (text: string) => void;
  onError: (err: VoiceError) => void;
}

const MIN_CONFIDENCE = 0.45;
const SILENCE_TIMEOUT_MS = 7000;
/** after the patient stops talking, wait this long before treating the sentence as finished */
const END_PAUSE_MS = 1500;
const MAX_LISTEN_MS = 20000;

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onaudiostart?: (() => void) | null;
}

function pickMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  for (const m of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}

export function useVoiceInput(serverSttAvailable: boolean) {
  const [browserSupported, setBrowserSupported] = useState(false);
  const [recorderSupported, setRecorderSupported] = useState(false);
  const [preferred, setPreferred] = useState<SttMode | 'auto'>('auto');
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [level, setLevel] = useState(0);
  const [busy, setBusy] = useState(false); // server transcription in flight

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const stopRecorderRef = useRef<(() => void) | null>(null);
  const sessionRef = useRef(0); // bumps on every start/cancel so stale callbacks are dropped

  useEffect(() => {
    setBrowserSupported(!!getRecognitionCtor());
    setRecorderSupported(typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia);
    const saved = localStorage.getItem('sd-stt') as SttMode | 'auto' | null;
    if (saved) setPreferred(saved);
  }, []);

  const mode: SttMode | null = (() => {
    const serverOk = serverSttAvailable && recorderSupported;
    if (preferred === 'server' && serverOk) return 'server';
    if (preferred === 'browser' && browserSupported) return 'browser';
    if (browserSupported) return 'browser';
    if (serverOk) return 'server';
    return null;
  })();

  const choose = useCallback((m: SttMode | 'auto') => {
    setPreferred(m);
    localStorage.setItem('sd-stt', m);
  }, []);

  // ── Browser engine ────────────────────────────────────────────
  const startBrowser = useCallback((lang: string, cb: VoiceCallbacks) => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return cb.onError('unsupported');
    const rec = new Ctor();
    recRef.current = rec;
    rec.lang = lang;
    // keep listening through short pauses (people think mid-sentence); we decide when they're done
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalText = '';
    let finalConfidence = 1;
    let gotAnything = false;
    let errored = false;
    let endTimer: ReturnType<typeof setTimeout> | undefined;
    /** everything heard so far, final or not — Android often ends without a "final" result */
    let lastHeard = '';
    // The silence clock starts when the mic is actually live — not while the permission prompt is open.
    let silenceTimer: ReturnType<typeof setTimeout> | undefined;
    const armSilence = () => {
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (!gotAnything) rec.abort();
      }, SILENCE_TIMEOUT_MS);
    };
    rec.onaudiostart = armSilence;
    const capTimer = setTimeout(() => rec.stop(), MAX_LISTEN_MS);
    const clearTimers = () => {
      clearTimeout(silenceTimer);
      clearTimeout(capTimer);
      clearTimeout(endTimer);
    };

    rec.onresult = (e) => {
      gotAnything = true;
      // results hold the whole utterance so far — rebuild it each time
      let fin = '';
      let live = '';
      let conf = 1;
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          fin = (fin + ' ' + r[0].transcript).trim();
          // Chrome on Android reports confidence 0 = "unknown", not "bad"
          if (r[0].confidence > 0) conf = Math.min(conf, r[0].confidence);
        } else live += r[0].transcript;
      }
      finalText = fin.replace(/\s+/g, ' ');
      lastHeard = (fin + ' ' + live).replace(/\s+/g, ' ').trim();
      finalConfidence = conf;
      setInterim((fin + ' ' + live).trim());
      clearTimeout(endTimer);
      endTimer = setTimeout(() => rec.stop(), live ? END_PAUSE_MS + 700 : END_PAUSE_MS);
    };
    rec.onerror = (e) => {
      errored = true;
      clearTimers();
      // words already heard win over a trailing error — onend will hand them over
      if (lastHeard && e.error !== 'not-allowed' && e.error !== 'service-not-allowed') return;
      setListening(false);
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') cb.onError('not-allowed');
      else if (e.error === 'network') cb.onError('network');
      else if (e.error === 'no-speech' || e.error === 'aborted') cb.onError('no-speech');
      else cb.onError('no-speech');
    };
    rec.onend = () => {
      clearTimers();
      setListening(false);
      recRef.current = null;
      if (errored && !lastHeard) return;
      if (!finalText && lastHeard) return cb.onFinal(lastHeard); // ended before finalising — use what we heard
      if (!finalText) return cb.onError('no-speech');
      if (finalConfidence < MIN_CONFIDENCE) return cb.onError('low-confidence');
      cb.onFinal(finalText);
    };
    setInterim('');
    setListening(true);
    // browsers without onaudiostart still get a silence limit (with time for the permission prompt)
    silenceTimer = setTimeout(() => {
      if (!gotAnything) rec.abort();
    }, SILENCE_TIMEOUT_MS + 8000);
    try {
      rec.start();
    } catch {
      setListening(false);
      cb.onError('unsupported');
    }
  }, []);

  // ── Server engine (record + VAD) ──────────────────────────────
  const startServer = useCallback(async (lang: string, cb: VoiceCallbacks) => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      return cb.onError('not-allowed');
    }
    const mime = pickMime();
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: BlobPart[] = [];
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);

    let heardSpeech = false;
    let lastLoud = performance.now();
    const startedAt = performance.now();
    let raf = 0;
    let stopped = false;

    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      if (recorder.state !== 'inactive') recorder.stop();
    };
    stopRecorderRef.current = stop;

    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      setLevel(Math.min(1, rms * 12));
      const now = performance.now();
      if (rms > 0.02) {
        heardSpeech = true;
        lastLoud = now;
      }
      if (!heardSpeech && now - startedAt > SILENCE_TIMEOUT_MS) return stop();
      if (heardSpeech && now - lastLoud > 1800) return stop(); // ~2 s pause = done
      if (now - startedAt > 25000) return stop(); // Sarvam real-time limit is 30 s
      raf = requestAnimationFrame(tick);
    };

    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      ctx.close().catch(() => {});
      setListening(false);
      setLevel(0);
      stopRecorderRef.current = null;
      if (!heardSpeech) return cb.onError('no-speech');
      setBusy(true);
      try {
        const form = new FormData();
        form.append('audio', new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
        form.append('lang', lang);
        const res = await fetch('/api/transcribe', { method: 'POST', body: form });
        const data = await res.json().catch(() => ({}));
        if (res.status === 501) return cb.onError('key-not-set');
        if (!res.ok) return cb.onError('server');
        const text = String(data.transcript ?? '').trim();
        setInterim(text);
        if (!text) return cb.onError('no-speech');
        cb.onFinal(text);
      } catch {
        cb.onError('network');
      } finally {
        setBusy(false);
      }
    };

    setInterim('');
    setListening(true);
    recorder.start();
    raf = requestAnimationFrame(tick);
  }, []);

  const start = useCallback(
    (lang: string, rawCb: VoiceCallbacks, forceMode?: SttMode) => {
      const session = ++sessionRef.current;
      const cb: VoiceCallbacks = {
        onFinal: (t) => session === sessionRef.current && rawCb.onFinal(t),
        onError: (e) => session === sessionRef.current && rawCb.onError(e),
      };
      const m = forceMode ?? mode;
      if (m === 'browser') {
        startBrowser(lang, {
          onFinal: cb.onFinal,
          onError: (err) => {
            // Web Speech needs Google's servers — if unreachable, retry once on our own STT.
            if (err === 'network' && serverSttAvailable && recorderSupported) startServer(lang, cb);
            else cb.onError(err);
          },
        });
      } else if (m === 'server') startServer(lang, cb);
      else cb.onError('unsupported');
    },
    [mode, recorderSupported, serverSttAvailable, startBrowser, startServer],
  );

  const stop = useCallback(() => {
    recRef.current?.stop();
    stopRecorderRef.current?.();
  }, []);

  const cancel = useCallback(() => {
    sessionRef.current++;
    recRef.current?.abort();
    stopRecorderRef.current?.();
    setListening(false);
  }, []);

  return {
    mode,
    preferred,
    choose,
    browserSupported,
    serverAvailable: serverSttAvailable && recorderSupported,
    listening,
    busy,
    interim,
    level,
    start,
    stop,
    cancel,
  };
}
