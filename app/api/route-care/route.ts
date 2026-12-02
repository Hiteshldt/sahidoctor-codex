import { NextResponse } from "next/server";
import { classifyTranscript } from "../../../lib/provider";
import { classifyWithConsent, MAX_TRANSCRIPT_LENGTH } from "../../../lib/routing";

export async function POST(request: Request) {
  // Read a bounded payload before parsing, including for chunked requests.
  const reader = request.body?.getReader();
  if (!reader) return NextResponse.json({ error: "Missing request body." }, { status: 400 });
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  let parsed: unknown;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 5000) {
        await reader.cancel();
        return NextResponse.json({ error: "Request too large." }, { status: 413 });
      }
      body += decoder.decode(value, { stream: true });
    }
    parsed = JSON.parse(body + decoder.decode());
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  } finally {
    reader.releaseLock();
  }

  if (!parsed || typeof parsed !== "object" || !("transcript" in parsed) ||
    typeof parsed.transcript !== "string" || parsed.transcript.length > MAX_TRANSCRIPT_LENGTH ||
    !("consent" in parsed) || parsed.consent !== true) {
    return NextResponse.json({ error: "Provide a short transcript and explicit consent." }, { status: 400 });
  }
  const result = await classifyWithConsent(parsed.transcript, parsed.consent, classifyTranscript);
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
