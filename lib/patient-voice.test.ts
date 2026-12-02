// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { PatientFlow } from "../app/components/patient-flow";
import type { Recognition } from "./voice";

it("waits for pending speech and detects the new emergency before ordinary routing", async () => {
  const instances: Recognition[] = [];
  class SpeechRecognition implements Recognition {
    lang = "";
    interimResults = false;
    onresult: Recognition["onresult"] = null;
    onerror: Recognition["onerror"] = null;
    onend: Recognition["onend"] = null;
    start = vi.fn();
    stop = vi.fn();
    abort = vi.fn();
    constructor() { instances.push(this); }
  }

  const globals = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const priorActEnvironment = globals.IS_REACT_ACT_ENVIRONMENT;
  globals.IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("SpeechRecognition", SpeechRecognition);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  function button(text: string) {
    const match = Array.from(container.querySelectorAll("button")).find((candidate) => candidate.textContent === text);
    if (!match) throw new Error("Missing button: " + text);
    return match;
  }

  try {
    await act(() => root.render(createElement(PatientFlow, { providerEnabled: false })));
    await act(() => button("Try sample text").click());
    await act(() => button("Use microphone").click());
    await act(() => button("Stop listening").click());
    const active = instances.at(-1);
    expect(active?.stop).toHaveBeenCalledOnce();
    expect(button("Find a care category").disabled).toBe(true);

    await act(() => {
      container.querySelector("form")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    expect(active?.abort).not.toHaveBeenCalled();
    expect(container.textContent).toContain("Start with one concern");

    await act(() => {
      active?.onresult?.({ results: [[{ transcript: "I cannot breathe" }]] });
      active?.onend?.();
    });
    expect(container.textContent).toContain("Seek emergency help now");
    expect(container.querySelector('a[href="tel:112"]')).not.toBeNull();
    expect(container.querySelector('a[href^="/appointments"]')).toBeNull();
  } finally {
    await act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
    globals.IS_REACT_ACT_ENVIRONMENT = priorActEnvironment;
  }
});
