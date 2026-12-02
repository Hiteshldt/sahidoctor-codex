# SahiDoctor

SahiDoctor is a Next.js App Router and TypeScript prototype for multilingual symptom routing, an English outpatient visit brief, and demo clinic bookings. This repository contains the application from the [original SahiDoctor repository](https://github.com/Hiteshldt/sahidoctor). [EVIDENCE.md](EVIDENCE.md) records the Codex work and its provenance.

## Run and verify

- `npm ci` installs dependencies from the committed lockfile.
- `npm run dev` starts the app at `http://localhost:3000`. The typed and built-in sample flows run without keys.
- `npm test` runs Vitest. `npm run typecheck` checks TypeScript. `npm run build` produces the production build.
- `docker compose up --build` starts the standalone image. `GET /api/health` reports which optional providers are configured.
- Use Node.js 20 or later, consistent with the Dockerfile. See [README.md](README.md) for setup and provider configuration.

## Architecture

| Path | Responsibility |
| --- | --- |
| `src/app` | Patient homepage, partner portal, admin redirect, and the analysis, transcription, speech synthesis, and health API routes |
| `src/components`, `src/hooks` | Patient and partner UI, voice capture, browser speech, conversation, and browser-local accounts |
| `src/lib/redFlagDetector.ts`, `src/lib/fallbackEngine.ts` | Deterministic emergency detection and key-free symptom routing |
| `src/lib/llm.ts`, `src/lib/speechProviders.ts` | Server-only adapters for optional recognition, synthesis, and text analysis |
| `src/lib/slots.ts`, `src/lib/store.ts`, `src/lib/partner.ts` | Demo slot availability, browser-local bookings, and partner scoping |
| `src/data`, `__tests__` | Synthetic demo fixtures and Vitest coverage |

## Working rules

- Preserve the deterministic emergency check before optional provider calls. Keep the rules-only path usable on device and with missing provider keys.
- Keep provider credentials in server-side environment variables. Use local `.env` or `.env.local` files and commit only placeholders in `.env.example`. Keep real transcripts, contact details, and account data out of fixtures, logs, and screenshots.
- Treat directory entries, demo OTPs and PINs, bookings, and checkout as prototype features. Verify workflows with synthetic inputs and avoid initiating external calls, messages, or payments during tests.
- Keep routing logic in `src/lib` and provider calls on the server. Follow the existing TypeScript, Zod, and Tailwind conventions.
- Run the test suite, typecheck, and production build before publishing source changes. Capture reproducible results and public links in the evidence pack.
