# SahiDoctor — Product Requirements Document

> **Scaler × Wispr Flow "Build for Bharat" Hackathon · Round 2**  
> **Solo Entry · Hitesh Gupta · hitesh.ledoth@gmail.com**  
> **Submission Deadline: 30 Nov 2026, 11:59 PM IST**

---

## Executive Summary

**SahiDoctor** is a voice-first medical specialist router and OPD prep companion for India. Users speak their symptoms in Hindi, Hinglish, or English, and the app:

1. Transcribes their speech in real time
2. Checks for emergency red-flag symptoms (offline, deterministic)
3. Routes them to the correct medical specialist with a plain-language explanation
4. Generates a structured English OPD Brief for the doctor
5. Connects them to nearby clinics via one-tap Call / pre-filled WhatsApp

**Theme:** Healthcare Access  
**Hackathon Track:** "The main task in your product is done by speaking."

> **This is a working prototype, not a full product.** One core voice flow, end-to-end. The full version is built at the finale (13 Dec).

---

## Product Vision & Scope

### What SahiDoctor IS (Hackathon Scope)

- A **voice-first specialist router**: speak symptoms → get the right specialist type
- An **OPD prep tool**: generates a structured English summary for the doctor
- A **safety gate**: offline red-flag detection for emergencies
- A **clinic connector**: one-tap Call / WhatsApp booking with pre-filled message

### What SahiDoctor IS NOT

- ❌ Not a diagnosis engine — explicitly states "routing guidance, not a diagnosis"
- ❌ Not a prescription service
- ❌ Not a full appointment booking marketplace (no live Practo-style slot APIs)
- ❌ Not a doctor-side EMR tool

### Scope Boundary (Prototype vs. Finale)

| Feature | Prototype (Round 2) | Finale (13 Dec) |
|---------|---------------------|------------------|
| Voice intake | ✅ Web Speech API | Capacitor native + BHASHINI |
| Languages | Hindi, Hinglish, English | + Tamil, Bengali, Marathi |
| Clinics | Mock JSON (12 clinics) | Real directory API |
| LLM routing | Optional key (fallback without) | Production LLM |
| Emergency | Offline keyword check | + GPS nearest hospital |
| OPD Brief | Generated card + WhatsApp share | + PDF + QR code |

---

## Document Map

See [README.md](./README.md) for the full document index covering all 14 docs:
- Rules → [HACKATHON-RULES.md](./HACKATHON-RULES.md)
- Problem → [PROBLEM-STATEMENT.md](./PROBLEM-STATEMENT.md)
- Architecture → [ARCHITECTURE.md](./ARCHITECTURE.md)
- UI/UX → [UI-UX-SPEC.md](./UI-UX-SPEC.md)
- Voice Flow → [VOICE-FLOW.md](./VOICE-FLOW.md)
- Schemas → [DATA-SCHEMAS.md](./DATA-SCHEMAS.md)
- Mock Data → [MOCK-DATA.md](./MOCK-DATA.md)
- Docker → [DOCKER-DEPLOY.md](./DOCKER-DEPLOY.md)
- Timeline → [BUILD-TIMELINE.md](./BUILD-TIMELINE.md)
- Testing → [TESTING.md](./TESTING.md)
- Pitch → [PITCH-DECK.md](./PITCH-DECK.md)
- Risks → [RISKS.md](./RISKS.md)
- Round 1 → [ROUND1-REFERENCE.md](./ROUND1-REFERENCE.md)

---

### Priority Order If Running Out of Time

1. **Working voice flow** (home → speak → result) — this is the demo
2. **Docker compose up works** — this is pass/fail
3. **Demo video** — this is what judges evaluate
4. **Pitch deck** — required submission
5. **Tests** — nice-to-have for code quality
6. **Live Vercel link** — optional bonus

---

*PRD v1.0 — Generated 30 Nov 2026*
