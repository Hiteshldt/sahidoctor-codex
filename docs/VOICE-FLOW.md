# Voice Flow Specification

---

## Complete Flow Diagram

```mermaid
sequenceDiagram
    actor U as User
    participant H as Home Screen
    participant M as Mic / Listening
    participant RF as Red-Flag Check<br/>(Client-side)
    participant API as /api/analyze<br/>(Server)
    participant LLM as LLM / Fallback
    participant R as Result Screen

    U->>H: Opens app
    H->>U: 🔊 "Namaste, apni takleef batayein"
    U->>H: Selects language (Hindi)
    U->>M: Taps mic button
    M->>M: Web Speech API starts (lang: hi-IN)
    U->>M: Speaks symptoms
    M->>M: Shows live transcript
    M->>M: Auto-stops after 2s silence
    M->>RF: Sends transcript text
    
    alt Emergency keywords detected
        RF->>U: 🔴 Emergency screen + 🔊 "108 par call karein"
    else No emergency
        RF->>API: POST /api/analyze {text, language}
        API->>LLM: Process symptoms
        LLM->>API: Structured JSON
        API->>R: Validated result
        R->>U: 🔊 Reads back summary for confirmation
        
        alt User says "Haan" or taps ✅
            R->>U: Shows specialist + clinics + OPD brief
            R->>U: 🔊 Speaks specialist recommendation
        else User says "Nahi" or taps 🔄
            R->>M: Back to listening (correction mode)
        end
    end
```

---

## Speech Recognition Configuration

```typescript
// Speech recognition setup
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.lang = selectedLanguage; // 'hi-IN' or 'en-IN'
recognition.continuous = false;       // Single utterance mode
recognition.interimResults = true;    // Show live transcript
recognition.maxAlternatives = 1;

// Auto-stop: Web Speech API stops after ~2s silence by default
// Manual stop: user taps "Ruk jaayein" button

// Confidence threshold
const MIN_CONFIDENCE = 0.6;
// If confidence < 0.6, trigger "Aawaz saaf nahi aayi" re-prompt
```

---

## Text-to-Speech Configuration

```typescript
// TTS setup
const speak = (text: string, lang: string = 'hi-IN') => {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;  // Slightly slower for clarity
  utterance.pitch = 1.0;
  speechSynthesis.speak(utterance);
};
```

---

## Follow-Up Question Logic

```
IF duration is missing:
  ASK: "Yeh takleef kitne din se ho rahi hai?"
  
IF severity is missing AND duration was asked:
  ASK: "Dard kitna tez hai — halka, medium ya bahut tez?"

MAX follow-ups: 2
After 2 follow-ups: proceed with available information
```

---

## Error Handling & Edge Cases

| Scenario | Detection | Response | Fallback |
|----------|-----------|----------|----------|
| **Background noise / low confidence** | `event.results[0][0].confidence < 0.6` | 🔊 "Aawaz saaf nahi aayi, phone muh ke paas laakar dobara bolein" + reset mic | After 2 failures: show body-area tap grid |
| **Complete silence** | No `result` event within 6 seconds | 🔊 Re-prompt once with example: "Jaise ki — pet mein dard, sar dard, ya bukhar" | Return to Home after 2nd silence |
| **Off-topic / non-medical input** | LLM returns no symptoms / fallback has no keyword match | 🔊 "Kripya apni sehat ki takleef batayein" | Show body-area tap grid |
| **Mixed language (code-switching)** | Natural — `hi-IN` model handles Hindi-English mixing | Accept seamlessly; reply in user's dominant language | Keep OPD Brief in English always |
| **Regional accents & colloquialisms** | Glossary mapping before LLM/fallback processing | Map to clinical terms (see MOCK-DATA.md §Glossary) | Unknown terms → `unclear_terms[]` → app asks about them |
| **Web Speech API not supported** | `typeof SpeechRecognition === 'undefined'` | Hide mic button; show prominent text input box | Full functionality via typing |
| **LLM API timeout (>8s)** | `AbortController` with 8s timeout | Retry once | Use fallback rule engine; show "Offline mode" banner |
| **LLM API key missing** | `!process.env.OPENAI_API_KEY && !process.env.GEMINI_API_KEY` | Use fallback rule engine automatically | Show "🔑 Add API key for smarter analysis" banner |
| **No internet (offline)** | `navigator.onLine === false` | Emergency buttons (108/112) still work; routing disabled | 🔊 "Internet nahi hai. Emergency ke liye 108 dabayein." |
| **Misheard input** | User says "Nahi" at confirmation step | Allow voice correction ("teen din nahi, teen hafte") — update only that field | "Dobara bolein" button returns to full mic |
