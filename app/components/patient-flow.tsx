"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { type CareResult, type Language, isSpecialty, languages, MAX_TRANSCRIPT_LENGTH, routeCare, specialties } from "../../lib/routing";
import { useVoice } from "./use-voice";

export function PatientFlow({ providerEnabled }: { providerEnabled: boolean }) {
  const [language, setLanguage] = useState<Language>("en");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<CareResult | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const resultPanel = useRef<HTMLElement>(null);
  const [providerFeedback, setProviderFeedback] = useState("");

  useEffect(() => () => {
    abort.current?.abort();
    abort.current = null;
  }, []);

  function resetResult() {
    abort.current?.abort();
    abort.current = null;
    setBusy(false);
    setConsent(false);
    setResult(null);
    setProviderFeedback("");
  }

  function update(value: string) {
    resetResult();
    setInput(value);
    const check = routeCare(value);
    if (check.kind === "emergency") setResult(check);
  }

  const voice = useVoice(update);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (voice.isPending()) return;
    resetResult();
    setResult(routeCare(input));
    resultPanel.current?.focus();
  }

  async function askProvider() {
    if (voice.isPending() || abort.current || !consent || !providerEnabled || result?.kind !== "uncertain" || input.length > MAX_TRANSCRIPT_LENGTH) return;
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setProviderFeedback("");
    try {
      const response = await fetch("/api/route-care", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ transcript: input, consent: true }),
      });
      if (!response.ok) throw new Error("Classification unavailable");
      const reply: unknown = await response.json();
      if (!controller.signal.aborted && reply && typeof reply === "object" &&
        "kind" in reply && reply.kind === "matched" && "specialty" in reply &&
        isSpecialty(reply.specialty)) {
        setResult({ kind: "matched", source: "provider", matches: [], specialty: reply.specialty });
      } else if (!controller.signal.aborted) {
        setProviderFeedback("Optional AI did not find a care category.");
      }
    } catch {
      if (!controller.signal.aborted) setProviderFeedback("Optional AI is unavailable. You can still use the local checker.");
    } finally {
      if (abort.current === controller) {
        abort.current = null;
        setBusy(false);
        setConsent(false);
      }
    }
  }

  return (
    <div className="care-grid">
      <form className="panel input-panel" onSubmit={submit}>
        <div className="section-title">
          <div><h2>Describe a symptom</h2><p>Type or speak in your preferred language.</p></div>
          <label className="language-label">Language
            <select value={language} onChange={(event) => { voice.cancel(); setLanguage(event.target.value as Language); }}>
              {Object.entries(languages).map(([id, lang]) => <option key={id} value={id}>{lang.name}</option>)}
            </select>
          </label>
        </div>
        <label htmlFor="symptom" className="sr-only">Symptom text</label>
        <textarea id="symptom" autoComplete="off" maxLength={MAX_TRANSCRIPT_LENGTH} value={input}
          placeholder={languages[language].sample} onChange={(event) => { voice.cancel(); update(event.target.value); }} />
        <div className="text-buttons">
          <button className="text-button" type="button" onClick={() => { voice.cancel(); update(languages[language].sample); }}>Try sample text</button>
          <span className="muted character-count">{input.length}/{MAX_TRANSCRIPT_LENGTH}</span>
        </div>
        {voice.voiceError && <p className="status-text" role="status">{voice.voiceError}</p>}
        <div className="actions">
          <button type="button" className="button secondary" aria-pressed={voice.phase !== "idle"} disabled={busy || voice.phase === "finishing"}
            onClick={() => voice.toggle(languages[language].speech)}>
            {voice.phase === "listening" ? "Stop listening" : voice.phase === "finishing" ? "Finishing transcription…" : "Use microphone"}
          </button>
          <button className="button primary" type="submit" disabled={!input.trim() || voice.phase !== "idle"}>Find a care category</button>
        </div>
        <p className="form-note">Rules process text on this device. Your browser may use a network service for voice recognition.</p>
      </form>
      <section ref={resultPanel} tabIndex={-1} className={"panel result-panel" + (result?.kind === "emergency" ? " emergency" : "")} aria-live="polite" aria-label="Care result">
        {result?.kind === "emergency" ? <>
          <p className="eyebrow">Emergency match</p>
          <h2>Seek emergency help now</h2>
          <p>The on-device rules matched <strong>{result.match}</strong>.</p>
          <a className="button danger" href="tel:112">Call 112 in India</a>
        </> : result?.kind === "matched" ? <>
          <p className="eyebrow">{result.source === "rules" ? "On-device rules" : "Optional AI classification"}</p>
          <h2 lang={languages[language].speech}>{specialties[result.specialty][language]}</h2>
          {result.matches.length > 0 && <p>Matched {result.matches.join(", ")}.</p>}
          <p>Explore available demo slots in the matching clinic.</p>
          <Link className="button primary" href={"/appointments?specialty=" + result.specialty}>View demo appointments</Link>
        </> : result?.kind === "uncertain" ? <>
          <p className="eyebrow">Care category</p>
          <h2>Couldn’t choose a category</h2>
          <p>{result.reason === "ambiguous" ? "Your text matched more than one category." : "Your text did not match a supported phrase."} Try describing one concern in simpler words.</p>
          {providerFeedback && <p>{providerFeedback}</p>}
          {providerEnabled && input.length > MAX_TRANSCRIPT_LENGTH && <p>Shorten the transcript to use the optional provider.</p>}
          {providerEnabled && result.reason !== "empty" && input.length <= MAX_TRANSCRIPT_LENGTH && <div className="consent">
            <label><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /> Allow OpenAI to receive this text once for optional classification.</label>
            <button type="button" className="button secondary" onClick={askProvider} disabled={!consent || busy || voice.phase !== "idle"}>{busy ? "Checking…" : "Ask optional AI"}</button>
          </div>}
        </> : <>
          <p className="eyebrow">Your care result</p>
          <div className="result-symbol" aria-hidden="true"><span /><span /><span /></div>
          <h2>Start with one concern</h2>
          <p>Use sample text to see the suggested specialty and which words matched.</p>
        </>}
      </section>
    </div>
  );
}
