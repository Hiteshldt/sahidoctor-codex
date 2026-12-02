import type { BodyArea } from '@/types';
import { findPhrase, phraseTokens, phraseUsable, scriptsOf, tokenize, tokenizeDetailed } from './text';
import { REGIONAL_PHRASES } from './regional';

/**
 * Colloquial Hindi / Hinglish / Indian-English symptom glossary.
 * Phrases can be written in Roman OR Devanagari — both go through the same
 * phonetic normaliser, so "पेट में जलन", "pet me jalan" and "pet mein jalan" all hit.
 */
export type Category =
  | 'stomach_acidity' | 'stomach_pain' | 'ear_pain' | 'ear_ringing' | 'throat_nose'
  | 'skin_rash' | 'skin_itching' | 'joint_pain' | 'back_pain' | 'chest_discomfort'
  | 'breathing_mild' | 'headache_recurring' | 'dizziness' | 'eye_problem' | 'urinary'
  | 'women_health' | 'mental_health' | 'dental' | 'diabetes_thyroid' | 'surgical' | 'muscle_sprain'
  | 'general' | 'medication';

export interface GlossaryEntry {
  id: string;
  phrases: string[];
  clinical: string; // English clinical description for the OPD brief
  hi: string; // Devanagari label (display for Hindi, speech for Hindi + Hinglish)
  hinglish: string; // Roman label
  body_area: BodyArea;
  category: Category;
}

export const MEDICAL_GLOSSARY: GlossaryEntry[] = [
  // ── Stomach / Gastro ──
  { id: 'acid_reflux', phrases: ['khatti dakar', 'khatte dakar', 'khatti dakaar', 'acidity', 'acid reflux', 'heartburn', 'खट्टी डकार', 'एसिडिटी'], clinical: 'acid reflux / sour belching', hi: 'खट्टी डकार', hinglish: 'khatti dakar', body_area: 'stomach', category: 'stomach_acidity' },
  { id: 'epigastric_burning', phrases: ['pet mein jalan', 'pet jalan', 'pet mein jalan hoti', 'stomach burning', 'burning in stomach', 'पेट में जलन'], clinical: 'epigastric burning', hi: 'पेट में जलन', hinglish: 'pet mein jalan', body_area: 'stomach', category: 'stomach_acidity' },
  { id: 'bloating', phrases: ['gas banti', 'gas ban rahi', 'pet phool', 'pet mein gas', 'bloating', 'gas problem', 'गैस बनती', 'पेट फूल'], clinical: 'flatulence / bloating', hi: 'पेट में गैस', hinglish: 'pet mein gas', body_area: 'stomach', category: 'stomach_pain' },
  { id: 'abdominal_pain', phrases: ['pet dard', 'pet mein dard', 'pet mein marod', 'stomach pain', 'stomach ache', 'abdominal pain', 'tummy pain', 'पेट दर्द', 'पेट में दर्द', 'stomach hurts', 'tummy hurts', 'belly pain', 'stomach is paining', 'pet kharab', 'pet kharaab', 'upset stomach', 'stomach upset', 'पेट खराब'], clinical: 'abdominal pain', hi: 'पेट में दर्द', hinglish: 'pet mein dard', body_area: 'stomach', category: 'stomach_pain' },
  { id: 'vomiting', phrases: ['ulti', 'ultiyan', 'ji machal', 'jee michla', 'vomiting', 'vomit', 'nausea', 'उल्टी', 'जी मिचला'], clinical: 'nausea / vomiting', hi: 'उल्टी', hinglish: 'ulti', body_area: 'stomach', category: 'stomach_pain' },
  { id: 'diarrhea', phrases: ['dast', 'loose motion', 'patla potty', 'diarrhea', 'diarrhoea', 'दस्त', 'लूज़ मोशन'], clinical: 'diarrhoea', hi: 'दस्त', hinglish: 'dast', body_area: 'stomach', category: 'stomach_pain' },
  { id: 'constipation', phrases: ['kabz', 'kabj', 'pet saaf nahi', 'constipation', 'कब्ज़', 'कब्ज'], clinical: 'constipation', hi: 'कब्ज़', hinglish: 'kabz', body_area: 'stomach', category: 'stomach_pain' },
  { id: 'appetite_loss', phrases: ['bhookh nahi', 'bhook nahi lagti', 'loss of appetite', 'भूख नहीं'], clinical: 'loss of appetite', hi: 'भूख नहीं लगना', hinglish: 'bhookh nahi lagna', body_area: 'stomach', category: 'stomach_pain' },

  // ── Ear / Nose / Throat ──
  { id: 'tinnitus', phrases: ['kaan mein seeti', 'kaan seeti', 'kaan mein awaaz', 'kaan baj', 'kaan mein ghanti', 'ringing in ear', 'ear ringing', 'tinnitus', 'कान में सीटी', 'कान में आवाज़'], clinical: 'tinnitus (ringing in ear)', hi: 'कान में सीटी', hinglish: 'kaan mein seeti', body_area: 'ear', category: 'ear_ringing' },
  { id: 'earache', phrases: ['kaan mein dard', 'kaan dard', 'ear pain', 'earache', 'कान में दर्द', 'कान दर्द', 'ear hurts', 'ear ache', 'ear is paining'], clinical: 'earache', hi: 'कान में दर्द', hinglish: 'kaan mein dard', body_area: 'ear', category: 'ear_pain' },
  { id: 'ear_discharge', phrases: ['kaan beh', 'kaan se paani', 'kaan se pus', 'ear discharge', 'कान बह', 'कान से पानी'], clinical: 'ear discharge', hi: 'कान बहना', hinglish: 'kaan behna', body_area: 'ear', category: 'ear_pain' },
  { id: 'hearing_loss', phrases: ['kam sunai', 'sunai nahi deta', 'hearing loss', 'कम सुनाई'], clinical: 'reduced hearing', hi: 'कम सुनाई देना', hinglish: 'kam sunai dena', body_area: 'ear', category: 'ear_pain' },
  { id: 'sore_throat', phrases: ['gale mein dard', 'gala dard', 'gala kharab', 'gale mein kharash', 'sore throat', 'throat pain', 'गले में दर्द', 'गला खराब', 'throat hurts', 'throat is paining'], clinical: 'sore throat', hi: 'गले में दर्द', hinglish: 'gale mein dard', body_area: 'throat', category: 'throat_nose' },
  { id: 'nasal_block', phrases: ['naak band', 'naak beh', 'sinus', 'blocked nose', 'runny nose', 'नाक बंद', 'नाक बह'], clinical: 'nasal congestion / rhinorrhoea', hi: 'नाक बंद या बहना', hinglish: 'naak band / behna', body_area: 'throat', category: 'throat_nose' },

  // ── Head / Neuro ──
  { id: 'headache', phrases: ['sar dard', 'sir dard', 'sar mein dard', 'sir mein dard', 'aadhe sar', 'migraine', 'headache', 'सर दर्द', 'सिर दर्द', 'सिर में दर्द', 'head hurts', 'head is paining', 'head ache', 'my head is hurting'], clinical: 'headache', hi: 'सिर दर्द', hinglish: 'sar dard', body_area: 'head', category: 'headache_recurring' },
  { id: 'vertigo', phrases: ['chakkar', 'sar ghum', 'sir ghoom', 'dizziness', 'dizzy', 'vertigo', 'चक्कर', 'सिर घूम'], clinical: 'dizziness / vertigo', hi: 'चक्कर आना', hinglish: 'chakkar aana', body_area: 'head', category: 'dizziness' },
  { id: 'numbness', phrases: ['jhunjhuni', 'sunn pad', 'haath sunn', 'numbness', 'tingling', 'झुनझुनी', 'सुन्न'], clinical: 'numbness / tingling', hi: 'झुनझुनी या सुन्नपन', hinglish: 'jhunjhuni', body_area: 'head', category: 'headache_recurring' },

  // ── Skin ──
  { id: 'itching', phrases: ['khujli', 'kharish', 'itching', 'itchy', 'खुजली'], clinical: 'pruritus (itching)', hi: 'खुजली', hinglish: 'khujli', body_area: 'skin', category: 'skin_itching' },
  { id: 'rash', phrases: ['daane', 'dane', 'chakatte', 'laal dhabbe', 'phunsi', 'rash', 'pimples', 'skin allergy', 'दाने', 'चकत्ते', 'फुंसी'], clinical: 'skin rash / eruptions', hi: 'दाने या चकत्ते', hinglish: 'daane', body_area: 'skin', category: 'skin_rash' },
  { id: 'hair_fall', phrases: ['baal jhad', 'baal gir', 'hair fall', 'बाल झड़'], clinical: 'hair fall', hi: 'बाल झड़ना', hinglish: 'baal jhadna', body_area: 'skin', category: 'skin_rash' },

  // ── Bones / Joints ──
  { id: 'knee_pain', phrases: ['ghutne mein dard', 'ghutne dard', 'ghutno mein dard', 'knee pain', 'घुटने में दर्द', 'घुटनों में दर्द', 'knee hurts', 'knees hurt'], clinical: 'knee pain', hi: 'घुटने में दर्द', hinglish: 'ghutne mein dard', body_area: 'bones_joints', category: 'joint_pain' },
  { id: 'joint_pain', phrases: ['jodon mein dard', 'jod dard', 'joint pain', 'jodo mein dard', 'जोड़ों में दर्द'], clinical: 'joint pain', hi: 'जोड़ों में दर्द', hinglish: 'jodon mein dard', body_area: 'bones_joints', category: 'joint_pain' },
  { id: 'back_pain', phrases: ['kamar dard', 'kamar mein dard', 'peeth dard', 'peeth mein dard', 'back pain', 'lower back', 'कमर दर्द', 'कमर में दर्द', 'पीठ दर्द', 'back hurts', 'back ache', 'lower back pain'], clinical: 'lower back pain', hi: 'कमर दर्द', hinglish: 'kamar dard', body_area: 'bones_joints', category: 'back_pain' },
  { id: 'neck_pain', phrases: ['gardan mein dard', 'gardan dard', 'neck pain', 'गर्दन में दर्द'], clinical: 'neck pain', hi: 'गर्दन में दर्द', hinglish: 'gardan mein dard', body_area: 'bones_joints', category: 'back_pain' },
  { id: 'swelling_joint', phrases: ['pair mein soojan', 'ghutne mein soojan', 'joint swelling', 'पैर में सूजन'], clinical: 'limb / joint swelling', hi: 'सूजन', hinglish: 'soojan', body_area: 'bones_joints', category: 'joint_pain' },

  // ── Chest / Heart / Lungs ──
  { id: 'chest_pain', phrases: ['chhati mein dard', 'seene mein dard', 'chest pain', 'chest discomfort', 'छाती में दर्द', 'सीने में दर्द'], clinical: 'chest pain', hi: 'छाती में दर्द', hinglish: 'chhati mein dard', body_area: 'chest', category: 'chest_discomfort' },
  { id: 'palpitations', phrases: ['dil ki dhadkan tez', 'dhadkan tez', 'ghabrahat', 'palpitations', 'heart racing', 'धड़कन तेज़', 'घबराहट'], clinical: 'palpitations', hi: 'धड़कन तेज़ होना', hinglish: 'dhadkan tez', body_area: 'chest', category: 'chest_discomfort' },
  { id: 'breathlessness', phrases: ['saans phoolna', 'saans phool', 'saans chadh', 'saans fool', 'breathlessness', 'short of breath', 'सांस फूलना', 'साँस फूल'], clinical: 'breathlessness on exertion', hi: 'सांस फूलना', hinglish: 'saans phoolna', body_area: 'chest', category: 'breathing_mild' },
  { id: 'cough', phrases: ['khansi', 'khaansi', 'balgam', 'cough', 'phlegm', 'खांसी', 'खाँसी', 'बलगम'], clinical: 'cough', hi: 'खांसी', hinglish: 'khansi', body_area: 'chest', category: 'breathing_mild' },
  { id: 'wheeze', phrases: ['seene mein ghar ghar', 'wheezing', 'asthma', 'दमा'], clinical: 'wheezing', hi: 'सीने में घरघराहट', hinglish: 'seene mein ghar-ghar', body_area: 'chest', category: 'breathing_mild' },

  // ── Eye ──
  { id: 'red_eye', phrases: ['aankh laal', 'aankhen laal', 'aankh mein jalan', 'aankh se paani', 'red eye', 'eye redness', 'आंख लाल', 'आँख लाल', 'red eyes', 'eyes are red', 'eye is red', 'itchy eyes', 'eyes itch', 'eye itching', 'aankh mein khujli', 'आंख में खुजली', 'आंखों में खुजली', 'आंख में जलन'], clinical: 'red / watering eye', hi: 'आंख लाल होना', hinglish: 'aankh laal', body_area: 'eye', category: 'eye_problem' },
  { id: 'blurred_vision', phrases: ['dhundla dikh', 'dhundhla', 'kam dikhta', 'saaf nahi dikhta', 'blurred vision', 'blurry vision', 'धुंधला दिख', 'कम दिखता'], clinical: 'blurred vision', hi: 'धुंधला दिखना', hinglish: 'dhundla dikhna', body_area: 'eye', category: 'eye_problem' },
  { id: 'eye_pain', phrases: ['aankh mein dard', 'eye pain', 'आंख में दर्द', 'eye hurts', 'eyes hurt', 'eyes are paining'], clinical: 'eye pain', hi: 'आंख में दर्द', hinglish: 'aankh mein dard', body_area: 'eye', category: 'eye_problem' },

  // ── Urinary ──
  { id: 'dysuria', phrases: ['peshab mein jalan', 'pesaab mein jalan', 'urine mein jalan', 'burning urine', 'burning urination', 'पेशाब में जलन', 'burning while urinating', 'burning when urinating', 'pain while urinating', 'pain when urinating', 'peshab karte samay jalan', 'पेशाब करते समय जलन'], clinical: 'dysuria (burning micturition)', hi: 'पेशाब में जलन', hinglish: 'peshab mein jalan', body_area: 'urinary', category: 'urinary' },
  { id: 'frequency', phrases: ['baar baar peshab', 'bar bar peshab', 'frequent urination', 'बार बार पेशाब'], clinical: 'increased urinary frequency', hi: 'बार-बार पेशाब', hinglish: 'baar-baar peshab', body_area: 'urinary', category: 'urinary' },
  { id: 'kidney_stone', phrases: ['pathri', 'kidney stone', 'पथरी'], clinical: 'flank pain (patient reports stone)', hi: 'पथरी', hinglish: 'pathri', body_area: 'urinary', category: 'urinary' },

  // ── Women's health ──
  { id: 'period_problem', phrases: ['period mein dard', 'mahavari', 'periods time pe nahi', 'masik dharm', 'period pain', 'irregular periods', 'white discharge', 'safed paani', 'माहवारी', 'पीरियड'], clinical: 'menstrual complaint', hi: 'माहवारी की समस्या', hinglish: 'periods ki problem', body_area: 'women_health', category: 'women_health' },
  { id: 'pregnancy', phrases: ['pregnant', 'garbh', 'pregnancy', 'गर्भ', 'प्रेग्नेंट'], clinical: 'pregnancy-related concern', hi: 'गर्भावस्था', hinglish: 'pregnancy', body_area: 'women_health', category: 'women_health' },

  // ── Mind ──
  { id: 'anxiety', phrases: ['tension rehti', 'man udaas', 'udaasi', 'dar lagta', 'anxiety', 'depression', 'stress', 'उदासी', 'तनाव', 'anxious', 'feel anxious', 'panic', 'ghabrahat', 'ghabrahat hoti', 'bechaini', 'घबराहट', 'बेचैनी', 'टेंशन'], clinical: 'low mood / anxiety', hi: 'उदासी या तनाव', hinglish: 'udaasi / tension', body_area: 'mind', category: 'mental_health' },

  // ── Teeth ──
  { id: 'toothache', phrases: ['daant dard', 'daant mein dard', 'daad dard', 'daad mein dard', 'toothache', 'tooth pain', 'teeth pain', 'cavity', 'keeda laga', 'दांत में दर्द', 'दांत दर्द', 'दाढ़ में दर्द', 'tooth hurts', 'teeth hurt', 'tooth ache', 'tooth is paining', 'my tooth'], clinical: 'toothache', hi: 'दांत में दर्द', hinglish: 'daant mein dard', body_area: 'teeth', category: 'dental' },
  { id: 'gum_bleeding', phrases: ['masoodon se khoon', 'masude se khoon', 'masoode sujan', 'bleeding gums', 'gum pain', 'मसूड़ों से खून'], clinical: 'bleeding / swollen gums', hi: 'मसूड़ों से खून', hinglish: 'masoodon se khoon', body_area: 'teeth', category: 'dental' },
  { id: 'tooth_sensitivity', phrases: ['thanda garam lagta daant', 'daant mein jhanjhanahat', 'sensitive teeth', 'tooth sensitivity', 'दांत में झनझनाहट'], clinical: 'dental sensitivity', hi: 'दांत में झनझनाहट', hinglish: 'daant mein jhanjhanahat', body_area: 'teeth', category: 'dental' },

  // ── Sugar / thyroid ──
  { id: 'high_sugar', phrases: ['sugar badh', 'sugar high', 'sugar level', 'sugar ki bimari', 'diabetes', 'madhumeh', 'baar baar pyaas', 'शुगर बढ़', 'मधुमेह', 'डायबिटीज'], clinical: 'raised blood sugar / diabetes concern', hi: 'शुगर बढ़ना', hinglish: 'sugar badhna', body_area: 'general', category: 'diabetes_thyroid' },
  { id: 'thyroid', phrases: ['thyroid badh', 'thyroid ki problem', 'thyroid ki bimari', 'thyroid problem', 'थायराइड की बीमारी', 'थायराइड बढ़'], clinical: 'thyroid concern', hi: 'थायराइड की समस्या', hinglish: 'thyroid ki problem', body_area: 'general', category: 'diabetes_thyroid' },

  // ── Surgical ──
  { id: 'piles', phrases: ['bawaseer', 'bavasir', 'piles', 'potty mein jalan', 'fissure', 'fistula', 'बवासीर'], clinical: 'perianal complaint (patient reports piles)', hi: 'बवासीर', hinglish: 'bawaseer', body_area: 'stomach', category: 'surgical' },
  { id: 'hernia', phrases: ['hernia', 'harniya', 'aant utarna', 'हर्निया'], clinical: 'groin / abdominal wall swelling (patient reports hernia)', hi: 'हर्निया', hinglish: 'hernia', body_area: 'stomach', category: 'surgical' },
  { id: 'lump', phrases: ['gaanth', 'ganth', 'lump', 'swelling lump', 'phoda', 'boil', 'गांठ', 'फोड़ा'], clinical: 'lump / swelling', hi: 'गांठ', hinglish: 'gaanth', body_area: 'skin', category: 'surgical' },

  // ── Muscles ──
  { id: 'sprain', phrases: ['moch', 'moch aa gayi', 'sprain', 'twisted ankle', 'pair mud gaya', 'मोच'], clinical: 'sprain', hi: 'मोच', hinglish: 'moch', body_area: 'bones_joints', category: 'muscle_sprain' },
  { id: 'stiffness', phrases: ['akdan', 'jakdan', 'muscle pull', 'muscle stiffness', 'nas chadh', 'अकड़न', 'जकड़न', 'नस चढ़'], clinical: 'muscle stiffness / strain', hi: 'मांसपेशियों में अकड़न', hinglish: 'akdan', body_area: 'bones_joints', category: 'muscle_sprain' },
  { id: 'animal_bite', phrases: ['kutte ne kaata', 'kutte ne kaat', 'bandar ne kaata', 'billi ne nakhun', 'dog bite', 'dog bit', 'कुत्ते ने काटा'], clinical: 'animal bite (needs anti-rabies assessment)', hi: 'कुत्ते का काटना', hinglish: 'kutte ka kaatna', body_area: 'general', category: 'general' },

  // ── General ──
  { id: 'fever', phrases: ['bukhar', 'bukhaar', 'taap', 'fever', 'temperature', 'बुखार', 'ताप'], clinical: 'fever', hi: 'बुखार', hinglish: 'bukhar', body_area: 'general', category: 'general' },
  { id: 'fatigue', phrases: ['thakan', 'thakaan', 'kamzori', 'kamjori', 'weakness', 'fatigue', 'tired', 'थकान', 'कमज़ोरी', 'कमजोरी'], clinical: 'fatigue / generalised weakness', hi: 'थकान या कमज़ोरी', hinglish: 'thakan / kamzori', body_area: 'general', category: 'general' },
  { id: 'high_bp', phrases: ['bp high', 'high bp', 'bp badh', 'bp badha', 'bp zyada', 'blood pressure high', 'high blood pressure', 'hypertension', 'बीपी हाई', 'हाई बीपी', 'बीपी बढ़', 'ब्लड प्रेशर'], clinical: 'raised blood pressure (patient reports)', hi: 'बीपी बढ़ा हुआ', hinglish: 'BP high', body_area: 'general', category: 'general' },
  { id: 'mouth_ulcer', phrases: ['muh mein chhale', 'munh mein chhale', 'muh ke chhale', 'chhale', 'mouth ulcer', 'mouth ulcers', 'मुंह में छाले', 'छाले'], clinical: 'oral ulcers', hi: 'मुंह में छाले', hinglish: 'munh mein chhale', body_area: 'general', category: 'general' },
  { id: 'injury', phrases: ['chot lag', 'chot lagi', 'chot aa', 'gir ke chot', 'injury', 'injured', 'चोट लग', 'चोट आ'], clinical: 'minor injury (patient reports)', hi: 'चोट', hinglish: 'chot', body_area: 'bones_joints', category: 'joint_pain' },
  { id: 'insomnia', phrases: ['neend nahi aati', 'neend nahi', 'insomnia', 'can not sleep', 'नींद नहीं', 'cannot sleep', "can't sleep", 'cant sleep', 'unable to sleep', 'trouble sleeping', 'नींद नहीं आती'], clinical: 'insomnia', hi: 'नींद नहीं आना', hinglish: 'neend nahi aana', body_area: 'general', category: 'general' },
  { id: 'body_ache', phrases: ['badan dard', 'sharir mein dard', 'body pain', 'body ache', 'बदन दर्द', 'शरीर में दर्द'], clinical: 'generalised body ache', hi: 'बदन दर्द', hinglish: 'badan dard', body_area: 'general', category: 'general' },
  { id: 'weight_loss', phrases: ['vajan kam', 'wajan ghat', 'weight loss', 'वज़न कम'], clinical: 'unintentional weight loss', hi: 'वज़न कम होना', hinglish: 'vajan kam hona', body_area: 'general', category: 'general' },

  // ── Medications (feed the OPD brief, not routing) ──
  { id: 'med_bp', phrases: ['bp ki goli', 'bp ki dawa', 'bp ki dawai', 'bp tablet', 'blood pressure tablet', 'बीपी की गोली', 'बीपी की दवा'], clinical: 'antihypertensive (patient reports "BP ki goli")', hi: 'बीपी की गोली', hinglish: 'BP ki goli', body_area: 'general', category: 'medication' },
  { id: 'med_sugar', phrases: ['sugar ki dawa', 'sugar ki goli', 'sugar ki dawai', 'insulin', 'metformin', 'शुगर की दवा', 'शुगर की गोली'], clinical: 'antidiabetic (patient reports "sugar ki dawa")', hi: 'शुगर की दवा', hinglish: 'sugar ki dawa', body_area: 'general', category: 'medication' },
  { id: 'med_thyroid', phrases: ['thyroid ki goli', 'thyroid ki dawa', 'thyronorm', 'थायराइड की गोली'], clinical: 'thyroid medication', hi: 'थायराइड की गोली', hinglish: 'thyroid ki goli', body_area: 'general', category: 'medication' },
  { id: 'med_painkiller', phrases: ['dard ki goli', 'painkiller', 'pain killer', 'combiflam', 'brufen', 'दर्द की गोली'], clinical: 'OTC analgesic / NSAID (self-medicated)', hi: 'दर्द की गोली', hinglish: 'dard ki goli', body_area: 'general', category: 'medication' },
  { id: 'med_paracetamol', phrases: ['paracetamol', 'crocin', 'dolo', 'calpol', 'पैरासिटामोल', 'क्रोसिन', 'डोलो'], clinical: 'paracetamol (self-medicated)', hi: 'पैरासिटामोल', hinglish: 'paracetamol', body_area: 'general', category: 'medication' },
  { id: 'med_antacid', phrases: ['gas ki goli', 'eno', 'digene', 'pan 40', 'pantop', 'गैस की गोली'], clinical: 'antacid / PPI (self-medicated)', hi: 'गैस की गोली', hinglish: 'gas ki goli', body_area: 'general', category: 'medication' },
];

// Merge regional-language phrases (Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi).
for (const entry of MEDICAL_GLOSSARY) {
  const extra = REGIONAL_PHRASES[entry.id];
  if (extra) entry.phrases.push(...extra);
}

export interface GlossaryHit {
  entry: GlossaryEntry;
  phrase: string;
  start: number;
  end: number;
  /** the patient's own words that matched, in their script */
  span: string;
}

const NEGATIONS = new Set(['nahi', 'nai', 'nahin', 'na', 'no', 'not', 'without', 'bina'].map((w) => tokenize(w, true)[0]));

/** Find every glossary entry mentioned in the text (one hit per entry, longest phrase wins). */
export function matchGlossary(text: string): GlossaryHit[] {
  const { tokens, src, words } = tokenizeDetailed(text);
  const scripts = scriptsOf(text);
  const hits: GlossaryHit[] = [];
  for (const entry of MEDICAL_GLOSSARY) {
    let best: GlossaryHit | null = null;
    for (const phrase of entry.phrases) {
      if (!phraseUsable(phrase, scripts)) continue;
      const pt = phraseTokens(phrase);
      const hit = findPhrase(tokens, pt);
      if (!hit) continue;
      // "dard nahi hai" → skip negated symptom (unless the phrase itself contains a negation)
      const negated = !pt.some((t) => NEGATIONS.has(t)) && NEGATIONS.has(tokens[hit.end + 1] ?? '');
      if (negated && entry.category !== 'medication') continue;
      const span = hit.end - hit.start;
      if (!best || span > best.end - best.start) {
        const spanText = words.slice(src[hit.start], src[hit.end] + 1).join(' ');
        best = { entry, phrase, start: hit.start, end: hit.end, span: spanText };
      }
    }
    if (best) hits.push(best);
  }
  return hits.sort((a, b) => a.start - b.start);
}

/** Lookup a single colloquial term → clinical description (null when unknown). */
export function lookupTerm(term: string): GlossaryEntry | null {
  const t = tokenize(term);
  for (const entry of MEDICAL_GLOSSARY) {
    for (const phrase of entry.phrases) {
      const pt = phraseTokens(phrase);
      if (pt.length === t.length && findPhrase(t, pt, 0)) return entry;
    }
  }
  return null;
}
