import { expect, it, vi } from "vitest";
import { discardRecording, type Recognition } from "./voice";

it("detaches a recording before abort so delayed speech cannot replace typed text", () => {
  const onresult = vi.fn();
  const onend = vi.fn();
  const active: Recognition = {
    lang: "hi-IN",
    interimResults: false,
    start: vi.fn(),
    stop: vi.fn(),
    onresult,
    onend,
    onerror: vi.fn(),
    abort: vi.fn(() => {
      active.onresult?.({ results: [[{ transcript: "stale speech" }]] });
      active.onend?.();
      throw new Error("The browser already closed recognition.");
    }),
  };
  const reference = { current: active as Recognition | null };

  expect(() => discardRecording(reference)).not.toThrow();
  expect(active.abort).toHaveBeenCalledOnce();
  expect(reference.current).toBeNull();
  expect(onresult).not.toHaveBeenCalled();
  expect(onend).not.toHaveBeenCalled();
});
