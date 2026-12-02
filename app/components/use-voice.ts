"use client";

import { useRef, useState } from "react";

type RecognitionEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export function useVoice(onTranscript: (transcript: string) => void) {
  const recognition = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  function toggle(locale: string) {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }

    const browser = window as SpeechWindow;
    const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Constructor) {
      setVoiceError("Voice input isn’t available in this browser. You can type instead.");
      return;
    }

    const instance = new Constructor();
    recognition.current = instance;
    instance.lang = locale;
    instance.interimResults = false;
    setVoiceError("");

    function release() {
      recognition.current = null;
      setListening(false);
    }

    instance.onresult = (event) => {
      const transcript = Array.from(event.results, (result) => result[0]?.transcript ?? "").join(" ");
      onTranscript(transcript);
    };
    instance.onerror = () => {
      setVoiceError("Voice input didn’t complete. Check microphone access or type instead.");
      release();
    };
    instance.onend = release;

    try {
      instance.start();
      setListening(true);
    } catch {
      release();
      setVoiceError("Couldn’t start voice input. You can type instead.");
    }
  }

  return { listening, voiceError, toggle };
}
