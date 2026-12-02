# SahiDoctor 🏥 — सही डॉक्टर, अपनी भाषा में

> Voice-first specialist router for Bharat. Speak your symptoms in **11 Indian languages** (English, हिंदी, Hinglish, বাংলা, मराठी, தமிழ், తెలుగు, ગુજરાતી, ಕನ್ನಡ, മലയാളം, ਪੰਜਾਬੀ). SahiDoctor tells you **which doctor to see** in plain words, finds nearby clinics (one-tap Call / WhatsApp), and writes a clean **English OPD Brief** for the doctor.
>
> *Scaler × Wispr Flow "Build for Bharat" — Round 2 · Theme: Healthcare access*

**Routing guidance, not a diagnosis.** SahiDoctor never names a disease and never suggests medicines.

---

## Quick start (Docker)

```bash
docker compose up --build
```

Open **http://localhost:3000**. No API keys and no `.env` file are needed.

### Without Docker

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # 89 unit tests
```

### No microphone?
Tap **✨ Try a demo** on the home screen for sample transcripts: English, Hinglish, Hindi, a 🚨 chest-pain emergency, unclear/noisy input, and one in the selected regional language. They play out in the same conversation, and you can also type there.

### Full patient journey (prototype)
**Speak → right specialist → doctor profile → pick a slot → pay → booked.**
- **Mobile navigation:** Home · Doctors · Talk · Bookings · Profile. Desktop users open the same assistant from the **Talk to SahiDoctor** dock centred at the bottom of the page.
- **Login:** phone + OTP. In the demo the OTP is shown on screen (`1234`), or use *Quick demo login*. **Voice needs a login.** Typing, demos and browsing don't.
- **Doctor profile page:** portrait, stats, languages spoken, clinic + map, and a **7-day slot picker** (morning/evening, taken slots struck out).
- **Checkout:** UPI (GPay / PhonePe / Paytm / BHIM), card, or pay at clinic. The bill is consultation fee + ₹19 booking fee (the marketplace model). **Demo gateway: nothing is charged.**
- **Bookings tab:** upcoming and past visits, with call, map and cancel. WhatsApp stays as a secondary "chat with clinic" option.
- Bookings and the demo account are stored in the browser (`localStorage`). A real launch would use OTP auth plus a bookings/payments backend.

### Talk to SahiDoctor: a hands-free conversation
Open it from the **centre mic** in the bottom nav (phone), the centred **Talk to SahiDoctor** dock (desktop) or the home hero. It is one chat-style session:
- **Hands-free:** you speak; SahiDoctor reads back what it heard and asks one short follow-up **aloud**, then the **mic reopens by itself** when it finishes talking. No "Answer" button. Usually 1–2 follow-ups, then the specialist card (**See doctors** · **Doctor brief**).
- **The language follows you:** switch to Hindi, Hinglish or type in a regional script mid-conversation, and the replies, the spoken voice and the next listening language switch with you (a small 🌐 chip marks the switch).
- **Type or dictate** in the same chat (Wispr Flow / Gboard dictation work in the text box). Common problems are one tap away as suggestion chips.
- The offline **red-flag check runs on every turn**; an emergency jumps straight to the 108 / 112 screen.
- If the browser's speech engine stalls, a timer keeps the conversation moving; if the mic is blocked, the chat says so and you can type.

### Partner portal: `/partner` (doctors, front desk, clinic admins)
Open **http://localhost:3000/partner** (`/admin` redirects there; also linked from *For clinics* and Profile). Pick a role, then your profile or clinic, then the demo PIN **`2468`**.
- **Doctor:** today's queue (check in, mark seen, earnings), own slots and leave, own profile as patients see it.
- **Clinic front desk:** the clinic's queue (check in → visit done / no-show) and **walk-in booking** into real free slots.
- **Clinic admin:** today, bookings and payouts, doctors (add / edit / hide) and slots — for one clinic, or **All clinics** for the SahiDoctor team. The Sahi Care branches are run as one hospital (15 doctors).
- Changes reach the patient app straight away in the same browser (new doctors become bookable and routable; closed slots disappear). Prototype storage is `localStorage`; production would use an API, a database and real staff accounts.

### The core idea: speak, then see the doctors
Say the problem in your language. SahiDoctor works out **which kind of doctor** you need and shows **real doctor profiles** for that specialty. Each profile has qualification, experience, fee, rating, distance, the languages the doctor speaks, and the next free slot, with one-tap **Call** or **Book on WhatsApp** (the OPD brief is attached).

- **18 categories**, including **Dentist**, **Veterinarian** (cows, buffaloes, goats, pets) and **Pediatrician**, plus Diabetes/Thyroid, Surgeon and Physiotherapist. Each has 3–4 dummy doctors (`src/data/doctors.json`, phone numbers are fake `+91 00000…`).
- **Who the patient is** changes the route: *"meri bhains ko bukhar"* → Vet, *"bachche ko khansi"* → Pediatrician, *"kutte ne kaata"* → the human sees a doctor.
- Doctors who **speak your language** rank higher.
- A **Doctors** tab (🩺 in the top bar) lets you browse and search every category.

### Feels like an app (and like a website on desktop)
- Full-screen, no page scroll. Every screen fits the phone, with actions in a bottom bar.
- The voice assistant opens from the centered microphone on mobile. **SOS** stays in the header, with an emergency call shortcut on Home.
- Language switcher in the top bar (bottom sheet with all 11 languages). English is the default.
- **Installable PWA**: manifest, icons and an offline service worker, so it can be added to the home screen and opens standalone. On desktop it becomes a website: top navigation, filter sidebar, two-column doctor page, a centred chat panel and a full site footer.

---

## What it does (one voice flow, end to end)

```
🎙️ Speak  →  🚨 offline red-flag check  →  🧠 understand  →  🔁 read-back + 1–2 follow-ups  →  🏥 specialist + clinics  →  📋 OPD brief / WhatsApp
```

1. **Listen.** Live transcript, auto-stops after you pause. Hindi uses `hi-IN` and also handles Hinglish code-switching; English uses `en-IN`.
2. **Safety first.** A deterministic, trilingual red-flag detector runs **in the browser before any network call**. It covers chest pain, stroke signs, breathing trouble, seizure, bleeding, poisoning/snake bite, and self-harm (which gets the Tele-MANAS **14416** line). Emergency screen: **108 / 112**.
3. **Understand.** It extracts symptoms, duration, severity and current medicines. Colloquial phrases are mapped to clinical terms: "khatti dakar" becomes acid reflux, "kaan mein seeti" becomes tinnitus, "BP ki goli" becomes antihypertensive.
4. **Converse by voice.** It reads back what it heard and asks **at most 2** follow-ups (duration first, then severity); the mic reopens on its own after each question.
5. **Route.** The specialist is shown in the patient's words ("Pet ke doctor") with a one-line reason, spoken aloud, plus the nearest clinics with `tel:` and a pre-filled WhatsApp booking message.
6. **OPD Brief.** A clinical-English summary with the patient's own words, ready to show, copy, print or share on WhatsApp.

---

## 🌏 11 languages, free and offline

| | How it works without any API |
|---|---|
| **Listening** | Browser speech recognition supports `en-IN, hi-IN, bn-IN, mr-IN, ta-IN, te-IN, gu-IN, kn-IN, ml-IN, pa-Guru-IN`. |
| **Understanding** | Indian scripts share one Unicode layout. [`text.ts`](src/lib/text.ts) maps Bengali, Gurmukhi, Gujarati, Tamil, Telugu, Kannada and Malayalam onto Devanagari, then onto one phonetic form, so a single glossary ([`regional.ts`](src/lib/regional.ts)) covers every script. It handles agglutinative suffixes (വയറുവേദന**യും**). |
| **Answering** | Specialist names, the reason sentence, follow-ups, durations and emergency text are all in the native language. The read-back echoes the patient's **own words**. |
| **Auto-detect** | Typing or dictating in another script (e.g. Kannada while the UI is set to English) switches the app to that language. |
| **Speaking** | The device's voice for that language (Android ships most Indian voices), or Sarvam Bulbul if a key is set. |

### Wispr Flow and keyboard dictation
Wispr Flow is a system-wide dictation app/keyboard (desktop, Android, iOS) with strong Hindi/Hinglish support. It has no public developer API, so SahiDoctor doesn't call it directly. Instead, the **Type** screen is built for dictation: Wispr Flow, Gboard 🎙️ or iOS dictation write straight into it in any language, and the engine auto-detects the script.

## 🎙️ Voice engine: why it's built this way for India

Voice is the main input, so there are several layers and each one has a fallback. **Nothing requires a key.**

| Layer | Default (zero key) | Optional upgrade | Why |
|---|---|---|---|
| **Speech → text** | Browser **Web Speech API** (`hi-IN` / `en-IN`), live interim transcript | **Sarvam AI Saarika** (Indic-first, handles Hinglish), a **self-hosted Whisper** (any OpenAI-compatible server on your machine/LAN, no cloud), OpenAI, or Gemini audio | Web Speech is free and on ~90% of Indian phones (Chrome/Android). It streams audio to Google, though, and is missing on Firefox and in some in-app webviews. In those cases the app **records with on-device voice-activity detection** and sends the clip to `/api/transcribe`. |
| **Text → speech** | Browser **SpeechSynthesis**, ranks the device's voices (Edge *Natural* / Google / Apple *Enhanced* first, novelty voices filtered out); the patient can pick a voice under *Voice & speech* | **Sarvam Bulbul** natural Hindi voice via `/api/tts` | If no Hindi voice is installed, the app **stays silent rather than read Hindi in an English accent**, and shows how to install one. Text is always on screen. |
| **Understanding** | Built-in **rule engine** (offline, also runs **in the browser** when there's no internet) | **Hybrid:** the rules answer instantly when confident (~50 ms). **OpenRouter** (free models) / OpenAI / Gemini only handle sentences the rules can't place, within a 12 s budget, then fall back to the rules | Fast and almost free at scale. Judges, and patients on weak 2G, still get a full working app. |

### India-specific details that matter
- **Devanagari ↔ Roman matching.** Chrome's `hi-IN` recogniser returns *"पेट में जलन"*, people type *"pet me jalan"*, and the glossary is Romanised. [`src/lib/text.ts`](src/lib/text.ts) transliterates Devanagari with **Hindi schwa deletion** (तकलीफ़ → *taklif*, धड़कन → *dharkan*). It then reduces spelling variants to a phonetic key (*chhaati / chati*, *zyada / jyaada*, *mein / me*), so one glossary covers both scripts and free spelling.
- **Hinglish is shown in Roman but spoken in Devanagari.** `hi-IN` voices mispronounce Roman Hindi, so every spoken line has a Devanagari twin.
- **Chrome on Android reports `confidence = 0`** for many results. That is treated as "unknown", not "bad", so real users don't get stuck in re-prompt loops.
- **Safety-first routing rules.** A short headache goes to a GP, a persistent one to Neurology. A cough under 2 weeks goes to a GP. Two specialties tied → GP. Negations ("dard nahi hai") are ignored for routing but **never** for red flags.

The **⚙️ Voice engine** panel on the home screen shows (and lets you switch) which STT/TTS/understanding engine is active.

---

## Environment variables (all optional)

Copy `.env.example` to `.env`. `docker compose` picks the values up automatically.

| Variable | Enables |
|---|---|
| `OPENROUTER_API_KEY` / `OPENROUTER_MODEL` | LLM understanding via [OpenRouter](https://openrouter.ai/keys). Default model `openrouter/free` auto-picks a **free** model |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | LLM understanding (+ OpenAI transcription) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | LLM understanding (+ Gemini audio transcription) |
| `SARVAM_API_KEY` (+ `SARVAM_STT_MODEL`, `SARVAM_TTS_MODEL`, `SARVAM_TTS_SPEAKER`) | Indian-language STT (Saarika) and natural Hindi TTS (Bulbul) |
| `STT_BASE_URL` (+ `STT_MODEL`, `STT_API_KEY`) | Self-hosted Whisper, e.g. `http://host.docker.internal:8000/v1` |

If a feature's key is missing, the API returns **`501 key_not_set`** with a readable message, and the UI quietly uses the zero-key path.

---

## API

| Route | Purpose |
|---|---|
| `POST /api/analyze` `{ transcript, language: 'hindi'\|'hinglish'\|'english' }` | Red-flag gate → LLM (if key) → rule engine. Returns a Zod-validated `AnalysisResult`. |
| `POST /api/transcribe` multipart `{ audio, lang }` | Server STT (Sarvam → local Whisper → OpenAI → Gemini) |
| `POST /api/tts` `{ text, lang }` | Sarvam Bulbul WAV |
| `GET /api/health` | Which optional engines are configured (never returns keys) |

---

## Project structure

```
src/
  app/                  layout, page, partner/ (+ admin/ redirect), api/{analyze,transcribe,tts,health}
  components/           SahiDoctorApp (app shell), ConversationPanel, one file per screen, bottom sheets, ui.tsx design system
  components/partner/   PartnerApp, PartnerLogin, PartnerShell, TodayQueue, WalkInBooking, BookingsPanel, DoctorsPanel, SchedulePanel, DoctorForm, MyProfilePanel
  hooks/                useConversation (hands-free loop + language switching), useVoiceInput (Web Speech + recorder/VAD), useSpeechSynthesis, useAnalyze
  lib/
    text.ts             Devanagari transliteration, schwa deletion, phonetic keys, fuzzy phrase match
    glossary.ts         ~50 colloquial symptom/medicine entries (Roman + Devanagari)
    regional.ts         symptoms, red flags, specialists, numbers for 8 regional languages
    languages.ts        language metadata + script detection
    i18n.ts             UI copy in 11 languages
    redFlagDetector.ts  trilingual emergency gate (108 / 112 / Tele-MANAS 14416)
    extract.ts          duration ("teen din", "pichle hafte", "2 weeks") + severity
    fallbackEngine.ts   zero-key routing + templated reason + OPD brief
    llm.ts              OpenAI / Gemini with timeout, retry, Zod + safety post-processing
    speechProviders.ts  Sarvam / Whisper-compatible / OpenAI / Gemini STT, Sarvam TTS
    doctorMatcher.ts    doctor directory, language-aware ranking, WhatsApp booking links
    subject.ts          who is the patient: self / child / animal
    slots.ts            7-day slot calendar, clinic hours, blocked slots / leave
    store.ts            shared browser storage for bookings + admin changes
    partner.ts          partner roles, facilities and scoping
    quickProblems.ts    common problems (home tiles + chat suggestions)
  data/                 doctors.json (60 dummy doctors, 18 specialties), demoTranscripts.json
__tests__/              121 unit tests (red flags, glossary, engine, schemas, doctors, slots, admin, partner roles, patient booking scope, 8 regional languages)
docs/                   PRD, architecture, UI spec, pitch outline, risks
```

**Tech:** Next.js 15 (standalone server) · React 19 · TypeScript strict · Tailwind CSS 4 · Zod · Vitest · Docker.

## Limits (prototype)
- Doctor data is **mock** (marked "Demo data" in the UI). Phone numbers are fake placeholders and distances are fixed demo values, not computed from GPS.
- The rule engine covers the common OPD presentations. For nuanced, multi-symptom stories, add an LLM key.
- Browser STT quality depends on the device and the network. Sarvam or self-hosted Whisper is recommended for production.

## Credits
- Doctor portraits: [Notionists](https://heyzoish.gumroad.com/l/notionists) by Zoish, via DiceBear. **CC0** (public domain), bundled in `public/avatars/`.
- Specialty icons and app logo: generated for this project (`public/specialties/`, `public/brand/`).
- Symptom icons: [Healthicons](https://healthicons.org) (outline set). **CC0**, recoloured to the brand teal, in `public/symptoms/`.
- Illustrations: [unDraw](https://undraw.co) by Katerina Limpitsouni. Free under the unDraw licence, recoloured, in `public/illustrations/`.
- Home photo: [Ketut Subiyanto on Pexels](https://www.pexels.com/photo/pensive-woman-in-traditional-indian-outfit-using-smartphone-4307689/), bundled as `public/illustrations/home-voice.webp`.
- Layout patterns studied from leading Indian health apps (desktop header + filter sidebar listing, slot-picker box, home hero with one primary action). No code, brand or images copied.

## License
MIT
