# Testing Plan

---

## Unit Tests

| Test File | What It Tests | Key Cases |
|-----------|--------------|-----------|
| `redFlagDetector.test.ts` | Emergency keyword detection | Hindi chest pain → emergency; English stroke → emergency; benign symptom → not emergency; mixed language → correct detection |
| `fallbackEngine.test.ts` | Rule-based symptom routing | Acidity → Gastro; ear ringing → ENT; unknown symptom → General Physician; multiple symptoms → highest-priority specialist |
| `glossary.test.ts` | Colloquial term mapping | "khatti dakar" → acid reflux; "chakkar" → dizziness; unknown term → returns null |
| `schemas.test.ts` | Zod schema validation | Valid JSON passes; missing required field fails; invalid enum value fails |
| `clinicMatcher.test.ts` | Clinic filtering by specialty | Gastroenterologist → returns 2 gastro clinics; unknown specialty → returns General Physician clinics |

---

## Integration Tests

| Test | What It Tests |
|------|--------------|
| API route with mock LLM | POST `/api/analyze` with Hinglish transcript → valid schema response |
| API route fallback mode | POST `/api/analyze` without API key → valid schema response from rule engine |
| Full flow (mocked speech) | Simulated transcript → red-flag check → analysis → result rendering |

---

## Manual Test Script (Pre-Submit)

Run this complete checklist before submitting:

```
1.  Fresh git clone → docker compose up → open localhost:3000
2.  App shows home screen with mic button (not a default Next.js page)
3.  No errors in console about missing API keys
4.  "Offline mode" banner visible
5.  Click demo transcript #1 (acidity) → result shows Gastroenterologist
6.  Click demo transcript #2 (ear ringing) → result shows ENT Specialist
7.  Click demo transcript #3 (chest pain) → emergency screen with 108/112
8.  Click demo transcript #4 (noisy) → re-prompt or body area grid
9.  Try actual mic (if available) → Hindi speech → result
10. Test on mobile viewport (375px) → all buttons ≥56px, text readable
11. OPD Brief renders with all fields filled
12. "Share on WhatsApp" → opens wa.me with pre-filled text
13. "Call" button → opens tel: link
14. Language selector works (Hindi ↔ English)
15. TTS speaks on result screen (Replay button works)
```

---

## Test Commands

```bash
# Run all unit tests
npm test

# Run specific test
npm test -- --testPathPattern=redFlagDetector

# Run with coverage
npm test -- --coverage
```
