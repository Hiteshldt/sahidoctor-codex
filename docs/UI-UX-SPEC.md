# UI/UX Specification

---

## Global Design Principles

> **Design for a first-time smartphone user on a ₹8,000 Android phone with a 5.5" screen.**

| Principle | Implementation |
|-----------|---------------|
| One task per screen | No multi-panel layouts, no sidebars |
| Big, bold typography | Body text: **20px min**; Headings: **28px+ bold** |
| Oversized touch targets | All buttons: **56px+ height**, full-width on mobile |
| High contrast | Dark text on white/light backgrounds; colored CTAs |
| Underlined links | Every tappable text link is **underlined** |
| No mandatory typing | Voice is always the primary input; text input is optional fallback |
| Replay on every response | Bold **"🔊 Phir se sunein"** button on every screen where app speaks |
| Mobile-first responsive | `max-width: 430px` centered container; works on desktop too |

---

## Screen Flow

```mermaid
flowchart TD
    S1["🏠 Home Screen\n(Language + Mic Button)"] -->|"Tap mic"| S2["🎙️ Listening Screen\n(Live transcript)"]
    S2 -->|"Speech ends"| R{"Red-Flag\nDetected?"}
    R -->|"🚨 Yes"| S3["🔴 Emergency Screen\n(Call 108/112)"]
    R -->|"No"| S4["🔄 Confirmation Screen\n(Read-back + Confirm)"]
    S4 -->|"Haan / ✅"| S5["🏥 Result Screen\n(Specialist + Clinics + OPD Brief)"]
    S4 -->|"Nahi / 🔄"| S2
    S5 -->|"Share"| S6["📤 WhatsApp Share"]
    S5 -->|"Show Doctor"| S7["📋 OPD Brief (Full View)"]
    
    S1 -->|"No mic / Firefox"| S8["⌨️ Text Input Fallback"]
    S8 --> R
    
    S2 -->|"2 failed attempts"| S9["👆 Body Area Tap Grid\n(Visual fallback)"]
    S9 --> S4
```

---

## Screen Wireframes

### Screen 1: Home

```
┌─────────────────────────────┐
│          SahiDoctor         │  ← 28px bold
│   सही डॉक्टर से मिलें        │  ← 18px subtitle
│                             │
│  ┌─────┐ ┌─────┐ ┌─────┐  │
│  │हिंदी │ │Hing.│ │Eng  │  │  ← Language pills (saved in localStorage)
│  └─────┘ └─────┘ └─────┘  │
│                             │
│      ┌─────────────┐       │
│      │   🎙️        │       │  ← 80px pulsing circle button
│      │  Bolkar     │       │
│      │  Batayein   │       │
│      └─────────────┘       │
│                             │
│  ┌─────────────────────┐   │
│  │ ⌨️ Type karna hai?   │   │  ← Text input fallback link (underlined)
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │ ▶ Demo dekhein       │   │  ← 4 clickable demo transcripts
│  └─────────────────────┘   │
│                             │
│  🔑 Running in offline     │  ← Only shown when no API key
│     mode. Add API key      │
│     for smarter analysis.  │
└─────────────────────────────┘
```

**On load behavior:**
- App greets aloud: *"Namaste, apni takleef apne shabdon mein batayein."*
- Language selection saved to `localStorage`, remembered on return
- If Web Speech API unavailable: hide mic, show text input prominently

---

### Screen 2: Listening

```
┌─────────────────────────────┐
│  🎙️ Sun raha hoon...        │  ← Animated waveform / pulsing dot
│                             │
│  ┌─────────────────────┐   │
│  │ "Teen din se khane  │   │  ← Live transcript, 22px, high-contrast
│  │  ke baad pet mein   │   │
│  │  jalan aur khatti   │   │
│  │  dakar aa rahi hai" │   │
│  └─────────────────────┘   │
│                             │
│  Auto-stops after 2s        │
│  silence                    │
│                             │
│  ┌─────────────────────┐   │
│  │ 🛑 Ruk jaayein       │   │  ← Manual stop button, 56px
│  └─────────────────────┘   │
└─────────────────────────────┘
```

---

### Screen 3: Emergency (Red-Flag Triggered)

```
┌─────────────────────────────┐
│  ⚠️ EMERGENCY               │  ← Full red background (#DC2626)
│                             │
│  Yeh emergency ho sakti     │  ← 24px white bold text
│  hai. Abhi hospital jaayein │
│  ya ambulance bulayein.     │
│                             │
│  ┌─────────────────────┐   │
│  │ 📞 CALL 108          │   │  ← 64px green button, full-width
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ 📞 CALL 112          │   │  ← 64px green button, full-width
│  └─────────────────────┘   │
│                             │
│  🔊 Phir se sunein          │  ← Replay the warning
│                             │
│  Yeh salah hai, ilaaj nahi  │  ← Disclaimer, 14px
└─────────────────────────────┘
```

**Behavior:** Spoken aloud urgently: *"Yeh emergency ho sakti hai, abhi 108 par call karein."*  
**Works offline:** Red-flag check is a client-side keyword matcher, runs before any API call.

---

### Screen 4: Confirmation

```
┌─────────────────────────────┐
│  Kya yeh sahi hai?          │  ← 24px bold
│                             │
│  Maine suna:                │
│  ┌─────────────────────┐   │
│  │ Takleef: Pet mein    │   │  ← Editable fields (tap to fix)
│  │   jalan aur khatti   │   │
│  │   dakar              │   │
│  │ Kitne din: 3 din     │   │
│  │ Dawa: BP ki goli     │   │
│  └─────────────────────┘   │
│                             │
│  🔊 Phir se sunein          │
│                             │
│  ┌─────────────────────┐   │
│  │ ✅ Haan, aage badhein │   │  ← 56px green button
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ 🔄 Dobara bolein      │   │  ← 56px outline button → back to mic
│  └─────────────────────┘   │
└─────────────────────────────┘
```

**Behavior:**
- Read back spoken aloud in user's language
- If duration/severity is missing, ask ONE follow-up question (max 2 total)
- User can speak correction ("teen din nahi, teen hafte") — only that field updates

---

### Screen 5: Result

```
┌─────────────────────────────┐
│  Aapko dikhana chahiye:     │  ← 20px
│                             │
│  ┌─────────────────────┐   │
│  │ 🏥 Pet ke Doctor      │   │  ← 28px bold, specialist in plain words
│  │  (Gastroenterologist) │   │  ← 16px English name
│  │                       │   │
│  │  Kyunki khane ke baad │   │  ← Plain-language explanation
│  │  jalan hoti hai aur   │   │
│  │  BP ki dawa se bhi    │   │
│  │  pet mein jalan ho    │   │
│  │  sakti hai.           │   │
│  └─────────────────────┘   │
│                             │
│  🔊 Phir se sunein          │
│                             │
│  ⚖️ Yeh salah hai, ilaaj   │  ← Disclaimer banner
│     nahi.                   │
│                             │
│  Paas ke clinic:            │  ← 20px bold
│  ┌─────────────────────┐   │
│  │ Dr. Sharma Clinic    │   │
│  │ 1.2 km · ₹300       │   │
│  │ [📞 Call] [💬 WhatsApp]│  │
│  ├─────────────────────┤   │
│  │ City Gastro Center   │   │
│  │ 2.5 km · ₹500       │   │
│  │ [📞 Call] [💬 WhatsApp]│  │
│  ├─────────────────────┤   │
│  │ Jeevan Hospital      │   │
│  │ 4.0 km · ₹400       │   │
│  │ [📞 Call] [💬 WhatsApp]│  │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │ 📋 Doctor ko dikhayen │   │  ← Opens OPD Brief full view
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ 📤 WhatsApp pe bhejein│   │  ← Shares OPD Brief via WhatsApp
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ 🏠 Naya sawaal        │   │  ← Reset to Home
│  └─────────────────────┘   │
└─────────────────────────────┘
```

---

### Screen 6: OPD Brief (Show Doctor View)

```
┌─────────────────────────────┐
│  📋 OPD Brief               │  ← 28px bold
│  Show this to your doctor   │  ← 16px English subtitle
│                             │
│  ┌─────────────────────┐   │
│  │ Chief Complaint:     │   │
│  │ Burning sensation in │   │  ← All in clinical English
│  │ upper abdomen after  │   │
│  │ meals with acid      │   │
│  │ reflux               │   │
│  │                      │   │
│  │ Duration: 3 days     │   │
│  │                      │   │
│  │ Severity: Moderate   │   │
│  │                      │   │
│  │ Current Medications: │   │
│  │ Antihypertensive     │   │
│  │ (patient reports     │   │
│  │ "BP ki goli")        │   │
│  │                      │   │
│  │ Patient's own words: │   │
│  │ "Teen din se khane   │   │
│  │  ke baad pet mein    │   │
│  │  jalan aur khatti    │   │
│  │  dakar aa rahi hai"  │   │
│  │                      │   │
│  │ Recommended:         │   │
│  │ Gastroenterologist   │   │
│  │                      │   │
│  │ ⚖️ AI-generated      │   │
│  │ routing guidance.    │   │
│  │ Not a diagnosis.     │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │ 📤 Share on WhatsApp  │   │  ← 56px
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ ← Back to results    │   │  ← 56px
│  └─────────────────────┘   │
└─────────────────────────────┘
```

---

### Screen 7: Body Area Tap Grid (Fallback)

```
┌─────────────────────────────┐
│  Kahan takleef hai?         │  ← 24px bold
│  Tap karein:                │
│                             │
│  ┌────┐ ┌────┐ ┌────┐     │
│  │ 🧠 │ │ 👂 │ │ 👁️ │     │
│  │Head│ │Ear │ │Eye │     │
│  └────┘ └────┘ └────┘     │
│  ┌────┐ ┌────┐ ┌────┐     │
│  │ 🫁 │ │ 🫃 │ │ 🦴 │     │
│  │Chest││Stom│ │Bone│     │
│  └────┘ └────┘ └────┘     │
│  ┌────┐ ┌────┐             │
│  │ 🩹 │ │ 🤒 │             │
│  │Skin│ │Fever│            │
│  └────┘ └────┘             │
│                             │
│  🎙️ Phir se bolein         │  ← Try voice again
└─────────────────────────────┘
```

Shown after 2 failed voice attempts as a visual fallback.
