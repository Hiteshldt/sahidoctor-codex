# Mock Data Specification

---

## Mock Clinics (12 clinics, 6 specialties)

```json
[
  {
    "id": "c1",
    "name": "Dr. Sharma Gastro Clinic",
    "specialty": "Gastroenterologist",
    "distance_km": 1.2,
    "fee_inr": 300,
    "phone": "+919876543210",
    "address": "Main Road, Near SBI Bank",
    "timings": "Mon-Sat 10AM-2PM, 5PM-8PM"
  },
  {
    "id": "c2",
    "name": "City Gastro & Liver Center",
    "specialty": "Gastroenterologist",
    "distance_km": 2.5,
    "fee_inr": 500,
    "phone": "+919876543211",
    "address": "Station Road, 2nd Floor",
    "timings": "Mon-Fri 9AM-1PM, 4PM-7PM"
  },
  {
    "id": "c3",
    "name": "Dr. Verma ENT Clinic",
    "specialty": "ENT",
    "distance_km": 0.8,
    "fee_inr": 250,
    "phone": "+919876543212",
    "address": "Gandhi Chowk, Above Medical Store",
    "timings": "Mon-Sat 9AM-1PM, 4PM-7PM"
  },
  {
    "id": "c4",
    "name": "Hearing & Balance Center",
    "specialty": "ENT",
    "distance_km": 3.0,
    "fee_inr": 400,
    "phone": "+919876543213",
    "address": "Civil Lines, Near District Hospital",
    "timings": "Mon-Fri 10AM-5PM"
  },
  {
    "id": "c5",
    "name": "SkinCare Clinic",
    "specialty": "Dermatologist",
    "distance_km": 1.5,
    "fee_inr": 350,
    "phone": "+919876543214",
    "address": "Market Road, 1st Floor",
    "timings": "Mon-Sat 11AM-2PM, 5PM-8PM"
  },
  {
    "id": "c6",
    "name": "Dr. Gupta Skin & Hair",
    "specialty": "Dermatologist",
    "distance_km": 2.0,
    "fee_inr": 450,
    "phone": "+919876543215",
    "address": "NH Road, Opposite Bus Stand",
    "timings": "Mon-Fri 10AM-1PM, 4PM-7PM"
  },
  {
    "id": "c7",
    "name": "Bone & Joint Clinic",
    "specialty": "Orthopedist",
    "distance_km": 1.8,
    "fee_inr": 400,
    "phone": "+919876543216",
    "address": "Hospital Road, Ground Floor",
    "timings": "Mon-Sat 9AM-1PM, 3PM-6PM"
  },
  {
    "id": "c8",
    "name": "City Ortho Center",
    "specialty": "Orthopedist",
    "distance_km": 3.5,
    "fee_inr": 500,
    "phone": "+919876543217",
    "address": "Ring Road, Near Petrol Pump",
    "timings": "Mon-Fri 10AM-2PM, 5PM-8PM"
  },
  {
    "id": "c9",
    "name": "Heart Care Clinic",
    "specialty": "Cardiologist",
    "distance_km": 2.0,
    "fee_inr": 600,
    "phone": "+919876543218",
    "address": "Mall Road, 3rd Floor",
    "timings": "Mon-Sat 10AM-2PM"
  },
  {
    "id": "c10",
    "name": "City Heart Hospital",
    "specialty": "Cardiologist",
    "distance_km": 4.0,
    "fee_inr": 800,
    "phone": "+919876543219",
    "address": "Bypass Road, Near Railway Station",
    "timings": "24x7 Emergency, OPD Mon-Sat 9AM-5PM"
  },
  {
    "id": "c11",
    "name": "Dr. Pandey General Clinic",
    "specialty": "General Physician",
    "distance_km": 0.5,
    "fee_inr": 200,
    "phone": "+919876543220",
    "address": "Bazaar Road, Near Post Office",
    "timings": "Mon-Sat 8AM-12PM, 4PM-8PM"
  },
  {
    "id": "c12",
    "name": "Family Health Center",
    "specialty": "General Physician",
    "distance_km": 1.0,
    "fee_inr": 250,
    "phone": "+919876543221",
    "address": "College Road, Ground Floor",
    "timings": "Mon-Sun 8AM-10PM"
  }
]
```

---

## Hindi/Hinglish Medical Glossary

```typescript
export const MEDICAL_GLOSSARY: Record<string, { clinical_term: string; body_area: string; category: string }> = {
  // Stomach / Gastro
  'khatti dakar':      { clinical_term: 'acid reflux',           body_area: 'stomach', category: 'stomach_acidity' },
  'pet mein jalan':    { clinical_term: 'epigastric burning',    body_area: 'stomach', category: 'stomach_acidity' },
  'acidity':           { clinical_term: 'acid reflux',           body_area: 'stomach', category: 'stomach_acidity' },
  'gas banti hai':     { clinical_term: 'flatulence/bloating',   body_area: 'stomach', category: 'stomach_pain' },
  'ulti':              { clinical_term: 'vomiting',              body_area: 'stomach', category: 'stomach_pain' },
  'dast':              { clinical_term: 'diarrhea',              body_area: 'stomach', category: 'stomach_pain' },
  'kabz':              { clinical_term: 'constipation',          body_area: 'stomach', category: 'stomach_pain' },
  
  // Ear / ENT
  'kaan mein seeti':   { clinical_term: 'tinnitus',             body_area: 'ear',     category: 'ear_ringing' },
  'kaan mein dard':    { clinical_term: 'earache',              body_area: 'ear',     category: 'ear_pain' },
  'kaan beh raha':     { clinical_term: 'ear discharge',        body_area: 'ear',     category: 'ear_pain' },
  
  // Head / Neuro
  'chakkar':           { clinical_term: 'dizziness/vertigo',    body_area: 'head',    category: 'headache_recurring' },
  'sar dard':          { clinical_term: 'headache',             body_area: 'head',    category: 'headache_recurring' },
  'sar ghum raha':     { clinical_term: 'vertigo',              body_area: 'head',    category: 'headache_recurring' },
  
  // Skin / Derma
  'khujli':            { clinical_term: 'itching',              body_area: 'skin',    category: 'skin_itching' },
  'daane':             { clinical_term: 'rash',                 body_area: 'skin',    category: 'skin_rash' },
  
  // Bones / Ortho
  'ghutne mein dard':  { clinical_term: 'knee pain',            body_area: 'bones_joints', category: 'joint_pain' },
  'kamar dard':        { clinical_term: 'lower back pain',      body_area: 'bones_joints', category: 'back_pain' },
  
  // Chest / Cardio / Pulmo
  'saans phoolna':     { clinical_term: 'breathlessness',       body_area: 'chest',   category: 'breathing_mild' },
  'chhati mein dard':  { clinical_term: 'chest pain',           body_area: 'chest',   category: 'chest_discomfort' },
  
  // Eye / Ophthalmo
  'aankh laal':        { clinical_term: 'eye redness',          body_area: 'eye',     category: 'eye_problem' },
  'dhundla dikhna':    { clinical_term: 'blurred vision',       body_area: 'eye',     category: 'eye_problem' },
  
  // General
  'bukhar':            { clinical_term: 'fever',                body_area: 'general', category: 'general' },
  'thakan':            { clinical_term: 'fatigue',              body_area: 'general', category: 'general' },
  'neend nahi aati':   { clinical_term: 'insomnia',             body_area: 'head',    category: 'general' },
  
  // Medications (not symptoms — used for OPD Brief)
  'BP ki goli':        { clinical_term: 'antihypertensive',     body_area: 'general', category: 'medication' },
  'sugar ki dawa':     { clinical_term: 'antidiabetic',         body_area: 'general', category: 'medication' },
  'thyroid ki goli':   { clinical_term: 'thyroid medication',   body_area: 'general', category: 'medication' },
};
```

---

## Emergency Red-Flag Keywords (Trilingual)

```typescript
export const EMERGENCY_KEYWORDS = {
  hindi: [
    'chhati mein dard', 'seene mein dard', 'saans nahi aa rahi',
    'saans lene mein taklif', 'behosh', 'gir gaya', 'gir gayi',
    'ek taraf ka sharir', 'haath pair nahi hil raha', 'khoon beh raha',
    'bahut zyada khoon', 'mirgi', 'daura', 'jhakta',
    'bol nahi pa raha', 'baat nahi ban rahi', 'muh teda'
  ],
  english: [
    'chest pain', 'heart attack', 'cannot breathe', 'can\'t breathe',
    'fainted', 'unconscious', 'paralysis', 'one side numb',
    'heavy bleeding', 'seizure', 'stroke', 'slurred speech'
  ],
  hinglish: [
    'chest mein pain', 'saans nahi aa rahi', 'behosh ho gaya',
    'body ka ek side kaam nahi kar raha', 'blood bahut nikal raha',
    'fit aa gaya', 'heart pain', 'breathing problem severe'
  ],
};
```

---

## Demo Transcripts (4 clickable samples)

| # | Label | Transcript | Expected Result |
|---|-------|-----------|-----------------|
| 1 | Hinglish Acidity | "Teen din se khane ke baad pet mein jalan aur khatti dakar aa rahi hai, BP ki goli chalti hai" | Gastroenterologist |
| 2 | Hindi Ear Ringing | "Pichle hafte se kaan mein seeti bajti rehti hai, raat ko zyada hoti hai" | ENT Specialist |
| 3 | Chest Pain Emergency | "Achanak se chhati mein bahut tez dard ho raha hai aur saans lene mein taklif" | 🚨 EMERGENCY → Call 108 |
| 4 | Unclear/Noisy Input | "...mmm...kuch...dard..." | Low confidence → re-prompt → body area grid |
