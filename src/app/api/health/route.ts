import { NextResponse } from 'next/server';
import type { HealthInfo } from '@/types';
import { configuredLlm } from '@/lib/llm';
import { configuredStt, configuredTts } from '@/lib/speechProviders';

export const dynamic = 'force-dynamic';

/** Which optional engines are configured. Never returns key values. */
export async function GET() {
  return NextResponse.json<HealthInfo & { status: 'ok' }>({
    status: 'ok',
    llm: configuredLlm(),
    stt: configuredStt(),
    tts: configuredTts(),
  });
}
