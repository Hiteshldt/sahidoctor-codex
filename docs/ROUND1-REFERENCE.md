# Round 1 Submissions (Reference)

> All three activities passed the AI quality check on the first try ✅

---

## Activity 1 — Idea (Passed ✅)

**Core idea:** Voice-first specialist router. Users speak symptoms in Hindi/Hinglish → app routes to correct specialist + generates English OPD brief. Targets non-English patients, elderly, Tier-2/3 India.

**Key points submitted:**
- Millions of Indians visit wrong clinic due to English-only medical search
- SahiDoctor: tap one button, speak naturally, get specialist routing
- 4-step voice flow: Listen → Safety check → Route → Connect + OPD Brief
- Voice is essential (not bolt-on) — people describe pain in colloquial phrases

---

## Activity 2 — Prompt (Passed ✅)

**Core prompt:** Detailed build spec for AI app builder covering:
- Next.js + TypeScript + Tailwind + Capacitor (deferred to Phase 2)
- Web Speech API (`@capacitor-community/speech-recognition` for native)
- Zod-validated JSON schema for all outputs
- 4 demo transcripts (acidity, ear ringing, chest pain emergency, noisy input)
- Emergency red-flag gate (offline, trilingual)
- Noise/accent/code-switching handling
- Mobile-first UI: 20px+ body text, 56px+ buttons, underlined links

---

## Activity 3 — Impact (Passed ✅)

**Who benefits:**
- 958M internet users (IAMAI–Kantar), 98% in Indic languages
- 149M+ aged 60+ (UNFPA)
- 66% specialized OPD costs out-of-pocket (NHA 2023–24)

**What changes:**
- Right specialist on first visit (saves ₹300–800 + travel)
- English OPD Brief for rushed 2-min consultations

**How we'd know (90-day pilot, 1000 intakes, 15 clinics):**
- ≥85% first-visit routing accuracy
- ≥80% voice completion by non-English users
- ≥40% fewer wasted visits
- ≥60% doctor OPD brief usage

**Main risk:** Misrouting overlapping symptoms + users treating guidance as diagnosis. Mitigated by: offline red-flag check, General Physician default, disclaimers.

---

## Round 2 Connection

Round 2 submission is an **extension of Round 1 idea** (selected in submission form). The prototype builds exactly what was described in Activities 1–3, with the two-mode engine (LLM + fallback) addition to satisfy the "no secret keys" requirement.
