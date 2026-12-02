# System Architecture & Tech Stack

---

## Architecture Decision: NOT Static Export

> ⚠️ **Critical finding:** Next.js `output: 'export'` (static export) **does not support API Routes or Server Actions**. Since SahiDoctor needs server-side LLM API calls (to hide API keys from the client), we must use a **standard Next.js server build** (Node.js runtime), NOT a static export.

This actually simplifies the Docker setup — we run Node.js directly instead of needing Nginx.

---

## High-Level Architecture

```mermaid
flowchart TD
    A["User's Phone Browser\n(Chrome/Edge)"] -->|"Speech → Text\n(Web Speech API)"| B["Next.js Frontend\n(React + Tailwind)"]
    B -->|"Text → Speech\n(SpeechSynthesis API)"| A
    B -->|"POST /api/analyze"| C["Next.js API Route\n(Server-side)"]
    C -->|"If API key exists"| D["LLM Provider\n(OpenAI / Google Gemini)"]
    C -->|"If NO API key"| E["Local Fallback Engine\n(Rule-based symptom matcher)"]
    D --> F["Zod-validated JSON Response"]
    E --> F
    F --> B
    B -->|"Renders"| G["Result Screen\n(Specialist + Clinics + OPD Brief)"]
    
    H["Red-Flag Detector\n(Client-side, offline)"] -->|"Emergency?"| I["Emergency Screen\n(Call 108/112)"]
    
    J["Mock Clinic Data\n(JSON)"] --> G
```

---

## Two-Mode Engine Design

This is the **key architectural decision** for the hackathon's "no secret keys" rule:

```mermaid
flowchart LR
    A["Symptom Text"] --> B{"API Key\nin .env?"}
    B -->|"Yes"| C["LLM Mode\n(GPT-4o-mini / Gemini Flash)"]
    B -->|"No"| D["Fallback Mode\n(Rule-based keyword matcher\n+ symptom-specialty map)"]
    C --> E["Zod Schema Validation"]
    D --> E
    E --> F["Validated Result"]
```

### Mode 1 — LLM Mode (when `OPENAI_API_KEY` or `GEMINI_API_KEY` is set)
- Full natural language understanding
- Handles code-switching, colloquialisms, nuanced descriptions
- Extracts structured JSON via system prompt

### Mode 2 — Fallback Mode (zero keys, default for judges)
- Rule-based keyword/phrase matching against a curated Hindi-English glossary
- Maps symptoms to body areas → specialties via a deterministic decision tree
- Still produces the same Zod-validated JSON output
- Shows a subtle banner: "🔑 Running in offline mode. Add an API key for smarter analysis."

> 💡 The fallback engine is NOT a toy — it covers the 20 most common OPD presentation patterns in India and produces accurate routing for straightforward cases. This ensures judges see a fully working app without any keys.

---

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Framework** | Next.js 15 (App Router) | Modern React, API routes for server-side LLM calls, great Docker support |
| **Language** | TypeScript (strict) | Type safety, Zod integration, fewer runtime bugs |
| **Styling** | Tailwind CSS 4 | Utility-first, rapid mobile-first prototyping |
| **Speech-to-Text** | Web Speech API (`webkitSpeechRecognition`) | Zero dependency, works in Chrome/Edge (90%+ of Indian mobile browsers), supports `hi-IN` |
| **Text-to-Speech** | SpeechSynthesis API | Built into all modern browsers, Hindi voice available |
| **Schema Validation** | Zod | Runtime type checking for LLM outputs |
| **LLM (optional)** | OpenAI GPT-4o-mini OR Google Gemini Flash | Cost-effective, fast, good Hindi/Hinglish understanding |
| **Containerization** | Docker + docker-compose | Hackathon requirement |
| **Deployment** | Vercel (live link bonus) | Free tier, instant Next.js deployment |

---

## Key Technical Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Static export vs. server | **Server (Node.js runtime)** | Need API routes to proxy LLM calls and hide keys |
| Capacitor native | **Skip for prototype** | Adds Gradle build complexity; not required for Round 2; mentioned in pitch deck as Phase 2 |
| Speech library | **Web Speech API (native)** | Zero npm dependency; Chrome on Android supports `hi-IN` natively |
| LLM provider | **Support both OpenAI & Gemini** | Either key works; cleaner `.env.example` |
| Database | **None (JSON files)** | Prototype doesn't need persistence; mock data in `/data/` |
| Auth | **None** | Prototype doesn't need user accounts |

---

## Browser Compatibility

| Browser | Web Speech API | SpeechSynthesis | Status |
|---------|---------------|-----------------|--------|
| Chrome (Android) | ✅ Full | ✅ Full | **Primary target** |
| Chrome (Desktop) | ✅ Full | ✅ Full | Demo/dev |
| Edge | ✅ Full | ✅ Full | Supported |
| Safari (iOS) | ✅ Supported | ✅ Supported | Secondary |
| Firefox | ❌ No STT | ✅ TTS only | Fallback: show text input |

---

## Language Codes for Web Speech API

```typescript
const SUPPORTED_LANGUAGES = {
  'Hindi': 'hi-IN',
  'Hinglish': 'hi-IN', // Best match; handles code-switching
  'English': 'en-IN',  // Indian English accent model
} as const;
```
