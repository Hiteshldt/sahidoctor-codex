"use client";

import { useEffect, useRef, useState } from "react";

import { discardRecording, type Recognition } from "../../lib/voice";

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export function useVoice(onTranscript: (transcript: string) => void) {
  const recognition = useRef<Recognition | null>(null);
  const [phase, setPhase] = useState<"idle" | "listening" | "finishing">("idle");
  const [voiceError, setVoiceError] = useState("");

  useEffect(() => () => discardRecording(recognition), []);

  function cancel() {
    discardRecording(recognition);
    setPhase("idle");
    setVoiceError("");
  }

  function toggle(locale: string) {
    if (recognition.current) {
      try {
        setPhase("finishing");
        recognition.current.stop();
      } catch {
        cancel();
      }
      return;
    }

    const browser = window as SpeechWindow;
    const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Constructor) {
      setVoiceError("Voice input isn’t available in this browser. You can type instead.");
      return;
    }

    let instance: Recognition;
    try {
      instance = new Constructor();
    } catch {
      setVoiceError("Couldn’t start voice input. You can type instead.");
      return;
    }
    recognition.current = instance;
    instance.lang = locale;
    instance.interimResults = false;
    setVoiceError("");

    function release() {
      if (recognition.current !== instance) return;
      recognition.current = null;
      setPhase("idle");
    }

    instance.onresult = (event) => {
      if (recognition.current !== instance) return;
      const transcript = Array.from(event.results, (result) => result[0]?.transcript ?? "").join(" ");
      onTranscript(transcript);
    };
    instance.onerror = () => {
      if (recognition.current !== instance) return;
      setVoiceError("Voice input didn’t complete. Check microphone access or type instead.");
      release();
    };
    instance.onend = release;

    try {
      instance.start();
      setPhase("listening");
    } catch {
      release();
      setVoiceError("Couldn’t start voice input. You can type instead.");
    }
  }

  return {
    phase,
    voiceError,
    toggle,
    cancel,
    isPending: () => recognition.current !== null,
  };
}
