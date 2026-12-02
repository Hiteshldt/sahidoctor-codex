import { describe, expect, it, vi } from "vitest";
import { classifyWithConsent, languages, MAX_TRANSCRIPT_LENGTH, routeCare } from "./routing";

describe("local routing", () => {
  it.each([
    [languages.en.sample, "skin"],
    [languages.hi.sample, "ent"],
    [languages.hinglish.sample, "dental"],
    [languages.ta.sample, "skin"],
    [languages.bn.sample, "eye"],
    ["FEVER, today!", "general"],
  ])("routes %s to %s without a provider", (transcript, specialty) => {
    expect(routeCare(transcript)).toMatchObject({ kind: "matched", specialty, source: "rules" });
  });

  it.each([
    "I have a rash and I can’t breathe.",
    "सांस नहीं आ रही।",
    "Saans nahi aa rahi!",
    "மூச்சு விட முடியவில்லை",
    "শ্বাস নিতে পারছি না",
  ])("prioritizes emergency phrases in %s", (text) => {
    expect(routeCare(text)).toMatchObject({ kind: "emergency", match: expect.any(String) });
  });

  it("still detects emergency language beyond the optional provider limit", () => {
    const voiceTranscript = "other words ".repeat(MAX_TRANSCRIPT_LENGTH) + " cannot breathe";
    expect(routeCare(voiceTranscript)).toMatchObject({ kind: "emergency", match: "cannot breathe" });
  });

  it("shows matched phrases and uses token boundaries", () => {
    expect(routeCare("I have a rash.")).toMatchObject({ matches: ["rash"] });
    expect(routeCare("crash")).toEqual({ kind: "uncertain", reason: "unmatched" });
    expect(routeCare("rash plus toothache")).toEqual({ kind: "uncertain", reason: "ambiguous" });
    expect(routeCare(" ... ")).toEqual({ kind: "uncertain", reason: "empty" });
  });
});

describe("optional provider", () => {
  it("never calls the provider for emergency, matched, empty, or non-consenting input", async () => {
    const provider = vi.fn();
    await expect(classifyWithConsent("rash and cannot breathe", true, provider)).resolves.toMatchObject({ kind: "emergency" });
    await classifyWithConsent("rash", true, provider);
    await classifyWithConsent("", true, provider);
    await classifyWithConsent("other concern", false, provider);
    expect(provider).not.toHaveBeenCalled();
  });

  it("accepts only a valid specialty for explicitly opted-in uncertain input", async () => {
    const provider = vi.fn().mockResolvedValue("eye");
    await expect(classifyWithConsent("other concern", true, provider)).resolves.toEqual({
      kind: "matched", specialty: "eye", source: "provider", matches: [],
    });
    expect(provider).toHaveBeenCalledExactlyOnceWith("other concern");
    provider.mockResolvedValue("emergency");
    await expect(classifyWithConsent("other concern", true, provider)).resolves.toMatchObject({ kind: "uncertain" });
  });

  it("preserves the local result if the provider fails", async () => {
    const provider = vi.fn().mockRejectedValue(new Error("timeout"));
    await expect(classifyWithConsent("other concern", true, provider)).resolves.toEqual({
      kind: "uncertain", reason: "unmatched",
    });
  });
});
