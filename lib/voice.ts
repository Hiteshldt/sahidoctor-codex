type RecognitionEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
export type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

export function discardRecording(reference: { current: Recognition | null }) {
  const active = reference.current;
  if (!active) return;
  reference.current = null;
  active.onend = null;
  active.onerror = null;
  active.onresult = null;
  try {
    active.abort();
  } catch {
    // The browser may already have ended the session. Its handlers are detached.
  }
}
