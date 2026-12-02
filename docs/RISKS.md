# Risks & Mitigations

---

## Risk Matrix

| Risk | Severity | Likelihood | Mitigation |
|------|----------|------------|------------|
| **Clinical misrouting** (e.g., cardiac pain classified as acidity) | 🔴 High | Medium | Offline red-flag keyword check runs BEFORE any AI analysis; ambiguous cases default to General Physician; every screen says "routing guidance, not diagnosis" |
| **User treats routing as diagnosis** | 🔴 High | Medium | Disclaimer on every result screen (spoken + written); never mention disease names; use "routing guidance" language consistently |
| **Docker compose up fails for judges** | 🔴 Critical | Low | Test fresh `git clone → docker compose up` multiple times; use `output: 'standalone'` for reproducible builds; zero external dependencies at startup |
| **Web Speech API unavailable** | 🟡 Medium | Low | Feature-detect and show text input fallback; demo panel works without mic; covers Firefox users |
| **LLM API rate limit / outage** | 🟡 Medium | Medium | Fallback rule engine activates automatically; 8-second timeout with single retry |
| **Hindi/Hinglish transcription accuracy** | 🟡 Medium | Medium | Glossary pre-processing normalizes colloquialisms; confirmation step catches misheard input; body area grid as visual fallback after 2 failures |
| **Judges don't have a mic** | 🟡 Medium | High | 4 clickable demo transcripts simulate voice input without needing an actual microphone |
| **Small-town clinic data staleness** | 🟢 Low | N/A (mock) | Mock data for prototype; real directory API in Phase 2 |
| **Hackathon submission rejected** | 🔴 Critical | Low | Follow every rule in HACKATHON-RULES.md; test all 4 deliverables before single submission |

---

## Dependency Risk Assessment

| Dependency | Risk | Fallback |
|-----------|------|----------|
| **Web Speech API** | Google could change/deprecate | Whisper API, BHASHINI (govt, free) |
| **OpenAI / Gemini API** | Cost increase, rate limits, outage | Built-in rule-based fallback engine (zero API cost) |
| **Chrome browser** | Users on Firefox/other | Text input fallback; 90%+ of Indian mobile users are on Chrome |
| **Vercel hosting** | Free tier limits | Self-hosted Docker on any VPS; app is portable |
| **Internet connectivity** | Rural areas, spotty connection | Emergency buttons (108/112) work offline; fallback "see General Physician" message |

---

## Medical Safety Guardrails

1. **No diagnosis** — App never names a disease or condition
2. **No prescriptions** — App never suggests medicines
3. **Red-flag first** — Emergency check runs before ANY other processing
4. **Disclaimers everywhere** — Spoken + written on every result screen
5. **Safe default** — Ambiguous cases → General Physician (never guesses a specialist)
6. **Patient's own words** — OPD Brief includes original transcript so doctor sees raw input
