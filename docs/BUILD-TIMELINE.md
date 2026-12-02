# Build Timeline & Milestones

> **Deadline: 30 Nov 2026, 11:59 PM IST**

---

## 24-Hour Schedule

| Phase | Time (IST) | Duration | Deliverable |
|-------|-----------|----------|-------------|
| **🌙 Sleep** | 12:00 AM – 8:00 AM | 8h | Rest |
| **M1: Foundation** | 8:00 AM – 10:00 AM | 2h | Next.js project setup, Tailwind, TypeScript config, all data files (clinics, glossary, emergency keywords, demo transcripts), Zod schemas, project structure |
| **M2: Core Voice UI** | 10:00 AM – 12:30 PM | 2.5h | Home screen, `useSpeechRecognition` hook, `useSpeechSynthesis` hook, Listening screen with live transcript, Language selector |
| **M3: Analysis Engine** | 12:30 PM – 2:30 PM | 2h | Red-flag detector (client-side), Fallback rule engine, `/api/analyze` route (LLM + fallback), Zod validation |
| **🍽️ Break** | 2:30 PM – 3:00 PM | 30m | Lunch |
| **M4: Result Flow** | 3:00 PM – 5:00 PM | 2h | Confirmation screen (read-back + confirm), Result screen (specialist + clinics), OPD Brief card, Body area grid fallback |
| **M5: Polish & Edge Cases** | 5:00 PM – 6:30 PM | 1.5h | Error handling (noise, silence, offline), Demo panel (4 samples), WhatsApp share links, "Key not set" banner, Mobile responsiveness polish |
| **M6: Docker & Deploy** | 6:30 PM – 8:00 PM | 1.5h | Dockerfile, docker-compose.yml, test `docker compose up` from clean clone, Deploy to Vercel, .env.example, README |
| **M7: Tests** | 8:00 PM – 9:00 PM | 1h | Unit tests (red-flag, glossary, fallback engine, schemas, clinic matcher) |
| **M8: Demo Video** | 9:00 PM – 10:00 PM | 1h | Record 2:30 YouTube demo showing: voice intake → confirmation → specialist result → emergency path → OPD brief → WhatsApp share |
| **M9: Pitch Deck** | 10:00 PM – 11:00 PM | 1h | 7–8 slide PDF: Problem (data-backed) → Users → Solution demo flow → Dependencies & fallbacks → Launch plan |
| **M10: Submit** | 11:00 PM – 11:30 PM | 30m | Final incognito check: GitHub, YouTube, PDF, live link. Submit once. |
| **🛡️ Buffer** | 11:30 PM – 11:59 PM | 29m | Emergency fixes only |

---

## Milestone Acceptance Criteria

| Milestone | Done When |
|-----------|-----------|
| **M1** | `npm run dev` loads an empty Next.js page; all JSON data files parse correctly |
| **M2** | Mic button captures Hindi speech, shows live transcript, TTS greets on load |
| **M3** | Demo transcript → valid Zod output (both LLM and fallback modes) |
| **M4** | Full flow: speak → confirm → see specialist + clinics + OPD brief |
| **M5** | All 4 demo transcripts work; error states handled; looks clean on 375px mobile |
| **M6** | Fresh `git clone && docker compose up` shows the app on `localhost:3000` with no env vars |
| **M7** | `npm test` — all tests pass |
| **M8** | YouTube video uploaded (public/unlisted), ≤3 min |
| **M9** | PDF exported, ≤10 MB, all 4 required sections covered |
| **M10** | Submission form filled + submitted on hackathon portal |

---

## Priority Order If Running Out of Time

1. **Working voice flow** (home → speak → result) — this is the demo
2. **Docker compose up works** — this is pass/fail
3. **Demo video** — this is what judges evaluate
4. **Pitch deck** — required submission
5. **Tests** — nice-to-have for code quality
6. **Live Vercel link** — optional bonus

---

## What to Cut If Behind Schedule

| If behind by... | Cut this | Keep this |
|----------------|----------|-----------|
| 1 hour | Skip unit tests (M7) | Everything else |
| 2 hours | Skip tests + simplify body area grid | Core flow + Docker + video + deck |
| 3 hours | Skip tests + live link + polish | Core flow + Docker + video + deck |
| 4+ hours | Emergency: get core flow working, record video of whatever works, make simple deck | Docker must work, video must exist |
