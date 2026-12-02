# Pitch Deck Outline & Demo Video Script

---

## Pitch Deck (PDF, ≤10 MB)

> **"We read the words in your deck, not the pictures, so write your key points as text."** — Every slide must have substantive text content.

### Required Coverage (from rules)
1. Problem and solution: who has the problem and how the product solves it
2. Who it's for: users and how many
3. What it depends on: voice tools, AI models, other services, and fallbacks
4. Launch plan: how to reach first users and grow

---

### Slide Structure (7–8 slides)

| # | Slide Title | Key Text Content |
|---|------------|-----------------|
| 1 | **SahiDoctor** — Voice-First Specialist Router for India | Theme: Healthcare Access. One-line pitch: "Speak your symptoms, find the right doctor." |
| 2 | **The Problem** | 958M internet users, 98% in Indic languages. 66% OPD costs out-of-pocket. 80% specialist shortfall in rural CHCs. 73% patients feel rushed. People describe "pet mein jalan" — apps expect "Gastroenterologist." Wrong specialist = wasted ₹300–800 + half-day travel + delayed care. |
| 3 | **Who It's For** | Primary: Non-English patients, elderly, caregivers in Tier-2/3 India. ~548M rural internet users. 149M+ aged 60+. Secondary: OPD doctors (clean intake briefs save 2–3 min per patient). |
| 4 | **How It Works** | Step-by-step voice flow: Tap mic → speak symptoms in Hindi/Hinglish → safety check → specialist match in plain words → nearby clinics (call/WhatsApp) → English OPD brief for doctor. Real example: "Teen din se khane ke baad pet mein jalan..." → Gastroenterologist + OPD Brief. |
| 5 | **What It Depends On** | Web Speech API (Chrome, free, works offline for TTS). LLM API (GPT-4o-mini / Gemini Flash — ~₹0.15/query). Fallback: rule-based engine works with zero API cost. If LLM costs rise: local model or free tiers. If Speech API changes: Whisper API or BHASHINI (govt, free). |
| 6 | **Safety & What We Don't Do** | No diagnosis, no prescriptions. Offline emergency detection (108/112). Clear disclaimers on every screen. Ambiguous cases → General Physician. |
| 7 | **Launch Plan** | Phase 1 (pilot): Partner with 15 clinics in 2 Tier-2/3 towns, QR code at reception. Phase 2: WhatsApp sharing (OPD briefs go viral). Phase 3: Capacitor Android app on Play Store. Growth lever: Every shared OPD brief is a product demo. |
| 8 | **Impact Metrics** | Pilot (90 days, 1000 intakes): ≥85% first-visit routing accuracy, ≥80% voice completion by non-English users, ≥40% fewer wasted visits, ≥60% doctor OPD brief usage. |

---

## Demo Video Script

**Duration:** 2:30–2:45 (under 3-minute cap)  
**Format:** Public or unlisted YouTube, screen recording of app on mobile viewport

| Timestamp | What to Show | What to Say |
|-----------|-------------|-------------|
| 0:00–0:15 | App loads on mobile. Greeting plays. | "SahiDoctor: speak your symptoms, find the right doctor. No English needed." |
| 0:15–0:45 | Select Hindi. Tap mic. Speak the acidity demo. Live transcript appears. | "I'll speak naturally in Hinglish: teen din se khane ke baad pet mein jalan..." |
| 0:45–1:05 | Confirmation screen. Read-back plays. Tap "Haan." | "The app reads back what it heard and I confirm it's correct." |
| 1:05–1:30 | Result: Gastroenterologist with plain Hindi explanation. 3 clinics. | "It tells me in simple Hindi I need a pet ke doctor, shows nearby clinics with one-tap call and WhatsApp." |
| 1:30–1:50 | OPD Brief card. WhatsApp share. | "This English OPD Brief goes to the doctor — complaint, duration, medicines. I share it via WhatsApp." |
| 1:50–2:10 | Emergency demo: speak chest pain. Red screen + 108/112. | "Now I'll test the emergency path — severe chest pain triggers an instant red alert with 108." |
| 2:10–2:25 | Show it works without API keys (banner visible). | "This works without any API keys — judges can clone the repo and run docker compose up." |
| 2:25–2:40 | End card: GitHub, live link, QR. | "SahiDoctor. Voice-first healthcare routing for Bharat." |

---

## Video Recording Tips

- Use Chrome DevTools mobile viewport (iPhone SE or Pixel 5 preset)
- Record with OBS or QuickTime screen recording
- Keep background quiet for voice demo
- Show both the normal path AND the emergency path
- End with the "no API keys needed" proof (shows offline mode banner)
