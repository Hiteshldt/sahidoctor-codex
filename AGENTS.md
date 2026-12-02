# SahiDoctor Codex rebuild

This is a new solo challenge project. The original [SahiDoctor](https://github.com/Hiteshldt/sahidoctor) is the read-only reference. Implement the rebuild here in small increments. Review the provenance, license, and contents of any proposed fixtures before reuse. Use synthetic data in the public app, tests, screenshots, and evidence.

## Reference architecture

| Area | Reference files and behavior |
| --- | --- |
| Patient and voice UI | `src/app/page.tsx` loads `SahiDoctorApp`. `useConversation` coordinates input and responses. `useVoiceInput` supports browser speech recognition and optional server transcription. Typed input is also available. |
| Routing and language | `text.ts`, `glossary.ts`, `regional.ts`, `languages.ts`, and `i18n.ts` normalize Indian-language text and supply localized terms and messages. `fallbackEngine.ts` applies deterministic routing. `redFlagDetector.ts` supplies the emergency check. |
| API and offline path | `POST /api/analyze` validates requests, checks emergency phrases, uses rules first, and can ask a configured LLM about ambiguous input. `useAnalyze` runs the rules locally when the network path fails. `/api/transcribe`, `/api/tts`, and `/api/health` support optional speech services and report configuration status. |
| Directory and booking | `src/data/doctors.json` is labeled mock data in the reference. `doctorMatcher.ts` ranks directory entries, `slots.ts` computes availability, and `store.ts` and `useAccount` persist demo bookings in browser storage. |
| Partner portal | `/partner`, `PartnerApp`, and `partner.ts` expose role-scoped demo queues, walk-ins, and schedule actions against the same browser store. The reference's client-side PIN and role scoping are prototype conveniences. |
| Verification | `__tests__/` contains Vitest cases for routing, emergency phrases, language behavior, schemas, slots, bookings, and partner scoping. |

## Rebuild conventions

- Use Next.js App Router, TypeScript in strict mode, Tailwind, and Vitest. Keep input normalization, emergency rules, routing, and slot logic in pure modules. Validate inputs at API and storage boundaries. Isolate optional speech and LLM providers behind server-only adapters.
- Keep voice capture and typed entry on the same text analysis path. Maintain an offline path for typed text and existing transcripts. Document when browser microphone or speech recognition requires browser support or a network connection.
- Model booking and partner behavior as a demo using clearly labeled synthetic profiles, slots, and appointment records. Use server-side authorization and ownership checks before any future integration with real records. Keep time zones and test clocks explicit for booking windows.
- Use a branch and PR per feature, with small descriptive commits. Record the model, reasoning effort, commands, test outcomes, and links in `EVIDENCE.md` after each stage. Use the challenge's stage names in order. Get approval on `PLAN.md` before implementation.

## Safety and privacy

- Emergency detection must never depend on an LLM. Run the deterministic check on device before any optional provider call and repeat it at the server boundary. A positive check takes precedence over routine recommendations and booking. Test that a detected emergency cannot invoke the LLM.
- Present routing as guidance to a care category. Treat uncertain or unsupported input explicitly. Do not present an undetected emergency as an assurance of safety. Keep the emergency path available without provider keys.
- Keep raw audio and symptom transcripts out of logs, evidence, and public fixtures. Require explicit user consent before an optional provider receives audio or symptom text. Keep keys in server-side environment variables, ignore local environment files, and commit only placeholder examples.
- Treat doctor directory reuse as pending. The original README labels it mock, but the JSON has name, phone, address, and photo fields. Verify values and provenance before any reuse. Prefer synthetic entries created for this rebuild.

## Commands

The commands below are the intended interface once the scaffold exists. Stage 1 contains repository instructions and evidence only.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install dependencies from the rebuild's checked-in lockfile |
| `npm run dev` | Run locally without provider keys |
| `npm run lint` and `npm run typecheck` | Check code and TypeScript |
| `npm test` | Run Vitest, including routing, emergency, and booking cases |
| `npm run build` | Produce the Next.js production build |
| `docker compose up` | Run the demo without keys once Docker support is implemented |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
