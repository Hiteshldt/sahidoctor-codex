"use client";

import { useEffect, useRef, useState } from "react";

import { discardRecording, type Recognition } from "../../lib/voice";

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export function useVoice(onTranscript: (transcript: string) => void) {
  const recognition = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  useEffect(() => () => discardRecording(recognition), []);

  function cancel() {
    discardRecording(recognition);
    setListening(false);
    setVoiceError("");
  }

  function toggle(locale: string) {
    if (recognition.current) {
      try {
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
      setListening(false);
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
      setListening(true);
    } catch {
      release();
      setVoiceError("Couldn’t start voice input. You can type instead.");
    }
  }

  return { listening, voiceError, toggle, cancel };
}
