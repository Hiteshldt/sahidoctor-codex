# SahiDoctor · Codex Evidence Pack

SahiDoctor is a voice-first prototype for routing symptom descriptions in Indian languages to a specialty, preparing an English outpatient visit brief, and demonstrating clinic bookings. This pack covers the original application and its exact source copy at [source revision 9ad486a](https://github.com/Hiteshldt/sahidoctor/commit/9ad486a). The initial public commit was recorded on **30 November 2026**. The original README identifies it as a Scaler × Wispr Flow entry.

- **Original source:** [Hiteshldt/sahidoctor](https://github.com/Hiteshldt/sahidoctor) and its [initial commit](https://github.com/Hiteshldt/sahidoctor/commit/6d47d01).
- **Published copy:** [Hiteshldt/sahidoctor-codex](https://github.com/Hiteshldt/sahidoctor-codex), [exact-copy PR #10](https://github.com/Hiteshldt/sahidoctor-codex/pull/10), and [live Vercel demo](https://sahidoctor-codex.vercel.app).

The original Codex chat records reviewed here support the specific activities below. Public Git history shows the source snapshots. The original chat is private and its prompts and output are summarized here. Model names refer to the Codex work, while the live app uses its rules engine with optional providers disabled.

## 1. Understand

**30 November · `gpt-6.2-sol`, medium.** I asked Codex to read the existing project documents and understand the app before making changes. Codex used local file and shell tools to trace voice intake, the emergency check, specialist routing, doctor selection, and browser-local prototype storage. Medium effort was appropriate for a read-only orientation.

**Evidence:** [Original PRD](https://github.com/Hiteshldt/sahidoctor/blob/9ad486a9a875bc8672b887159cb7095dea334280/docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md)

## 2. Plan

**30 November · `gpt-6.2-sol`, high.** Codex reviewed the running desktop and 390 px mobile layouts and reproduced a doctor-search reset after returning from a profile. It proposed making voice and sample entry easier to discover, keeping emergency actions close to the alert, and retaining doctor filters across navigation. The browser observations shaped the plan. High effort was appropriate because the changes spanned navigation, speech, and responsive layout.

**Evidence:** [UI and UX specification](docs/UI-UX-SPEC.md) · [Original patient app shell](https://github.com/Hiteshldt/sahidoctor/blob/9ad486a9a875bc8672b887159cb7095dea334280/src/components/SahiDoctorApp.tsx)

## 3. Build

**30 November · `gpt-6.2-sol`, high.** Codex edited the original project to add a centered mobile microphone and a floating desktop assistant entry, refine Home and Emergency layouts, and keep search and filter state when reopening the doctor list. The recorded session includes UI and localization edits. Later original commits continued the voice and language work.

**Evidence:** [Initial source snapshot](https://github.com/Hiteshldt/sahidoctor/commit/6d47d01) · [Mobile microphone follow-up](https://github.com/Hiteshldt/sahidoctor/commit/c191783) · [Result-language follow-up](https://github.com/Hiteshldt/sahidoctor/commit/61458db)

## 4. Test

**30 November and 2 December · `gpt-6.2-sol`, high.** The original implementation session recorded 109 passing tests, TypeScript checks, and an isolated production build. Verification of the exact published copy ran `npm test`, `npm run typecheck`, and `npm run build`; all **195 tests** passed. A Docker image also started and served the app without keys. The tests include language handling, emergency matching, and demo booking and partner logic.

**Evidence:** [Test suite](__tests__) · [Test guide](docs/TESTING.md) · [Exact-copy PR](https://github.com/Hiteshldt/sahidoctor-codex/pull/10)

## 5. Review

**2 December · `gpt-6.2-sol`, high.** Codex used browser tools and synthetic inputs to verify Hinglish analysis, the English visit brief, emergency routing, the doctor directory, booking, partner check-in and completion, and the result in patient history. It also checked the 390 px layout and exercised the live API with Hinglish, Tamil, and emergency samples. Physical microphone capture was outside the verification performed. The deployment reports no optional AI or server speech providers.

**Evidence:** [Live patient app](https://sahidoctor-codex.vercel.app) · [Partner portal](https://sahidoctor-codex.vercel.app/partner) · [Runtime status](https://sahidoctor-codex.vercel.app/api/health)

## 6. Document

**30 November and 2 December · `gpt-6.2-sol`, high.** The original Codex implementation updated the README to explain the microphone entry points and conversation flow. The present documentation adds the verified architecture and run commands for coding agents, and records the original and follow-up work in this pack.

**Evidence:** [README](README.md) · [Agent guide](AGENTS.md) · [Original pitch deck and screenshots](docs/PITCH-DECK.md)

## 7. Ship

**30 November and 2 December · `gpt-6.2-sol`, high for the copy and release verification.** The original repository records a Vercel release milestone. During the follow-up, Codex copied the tracked original files into this repository without transferring local credentials, checked Git tree equality, pushed through PR #10, and verified the public homepage, partner portal, and health endpoint. This evidence and the agent guide were added afterward as documentation.

**Evidence:** [Original release milestone](https://github.com/Hiteshldt/sahidoctor/commit/1110340) · [Exact-copy merge commit](https://github.com/Hiteshldt/sahidoctor-codex/commit/f3749bd45da6636e170fd43a9ec10d052e265379) · [Live site](https://sahidoctor-codex.vercel.app)

## 8. Automate

**2 December · `gpt-6.2-sol`, high.** Codex used the GitHub and Vercel CLIs to verify the Git-connected project's automatic PR preview and the production deployment triggered by merging the exact-copy PR. The project also has repeatable npm scripts and a Docker health check. The deployment evidence here is the Git-triggered Vercel pipeline.

**Evidence:** [PR #10 and its checks](https://github.com/Hiteshldt/sahidoctor-codex/pull/10/checks) · [Vercel Git production deployment](https://sahidoctor-codex-9txhs5ki3-hiteshldts-projects.vercel.app) · [Dockerfile health check](Dockerfile)
