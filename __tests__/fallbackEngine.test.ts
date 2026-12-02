import { describe, expect, it } from 'vitest';
import { analyzeWithRules, detectLanguage, readBack } from '@/lib/fallbackEngine';
import { AnalysisResultSchema } from '@/types';

function route(text: string, lang: 'hindi' | 'hinglish' | 'english' = 'hinglish') {
  const r = analyzeWithRules(text, lang);
  if (!r.ok) throw new Error('no symptoms for: ' + text);
  return r.result;
}

describe('fallbackEngine', () => {
  it('demo 1: Hinglish acidity → Gastroenterologist, 3 days, BP meds', () => {
    const r = route('Teen din se khane ke baad pet mein jalan aur khatti dakar aa rahi hai, BP ki goli chalti hai');
    expect(r.specialist).toBe('Gastroenterologist');
    expect(r.specialist_local).toBe('Pet ke doctor');
    expect(r.duration).toBe('3 days');
    expect(r.current_meds[0]).toMatch(/antihypertensive/);
    expect(r.opd_brief_en.chief_complaint).toMatch(/epigastric burning/i);
    expect(AnalysisResultSchema.safeParse(r).success).toBe(true);
  });

  it('demo 2: Hindi (Devanagari) ear ringing → ENT', () => {
    const r = route('पिछले हफ्ते से कान में सीटी बजती रहती है, रात को ज़्यादा होती है', 'hindi');
    expect(r.specialist).toBe('ENT Specialist');
    expect(r.duration).toBe('since last week');
    expect(r.detected_language).toBe('hindi');
    expect(r.specialist_local).toBe('कान-नाक-गले के डॉक्टर');
  });

  it('demo 3: chest pain → emergency', () => {
    const r = route('Achanak se chhati mein bahut tez dard ho raha hai aur saans lene mein taklif');
    expect(r.is_emergency).toBe(true);
    expect(r.follow_up_question).toBeNull();
  });

  it('demo 4: noisy input → no symptoms', () => {
    expect(analyzeWithRules('...mmm...kuch...dard...', 'hinglish').ok).toBe(false);
  });

  it('Devanagari acidity matches the same as Roman', () => {
    expect(route('तीन दिन से खाने के बाद पेट में जलन और खट्टी डकार आ रही है', 'hindi').specialist).toBe('Gastroenterologist');
  });

  it('unknown but health-ish → General Physician for general symptoms', () => {
    expect(route('do din se bukhar aur thakan hai').specialist).toBe('General Physician');
  });

  it('short headache → GP, persistent headache → Neurologist', () => {
    expect(route('kal se sar dard hai').specialist).toBe('General Physician');
    expect(route('teen hafte se sar dard rehta hai').specialist).toBe('Neurologist');
  });

  it('specific complaint outweighs a general one', () => {
    expect(route('bukhar ke saath kaan mein dard').specialist).toBe('ENT Specialist');
  });

  it('two different specialties tied → General Physician (safe default)', () => {
    expect(route('khujli hai aur ghutne mein dard hai').specialist).toBe('General Physician');
  });

  it('English input works', () => {
    const r = route('I have itching and a rash on my arm for 5 days, it is mild', 'english');
    expect(r.specialist).toBe('Dermatologist');
    expect(r.severity).toBe('mild');
    expect(r.duration).toBe('5 days');
  });

  it('asks a follow-up for missing duration, then severity', () => {
    expect(route('pet mein dard').follow_up_question).toMatch(/kitne din/);
    expect(route('do din se pet mein dard').follow_up_question).toMatch(/kitni tez/);
    expect(route('do din se pet mein bahut tez dard').follow_up_question).toBeNull();
  });

  it('negated symptom is ignored', () => {
    expect(route('sar dard nahi hai, bas khujli hai').specialist).toBe('Dermatologist');
  });

  it('read-back speaks Devanagari even in Hinglish mode', () => {
    const rb = readBack(route('Teen din se pet mein jalan'), 'hinglish');
    expect(rb.text).toMatch(/Maine suna/);
    expect(rb.speak).toMatch(/मैंने सुना: पेट में जलन, 3 दिन से/);
  });

  it('detects language', () => {
    expect(detectLanguage('पेट में दर्द')).toBe('hindi');
    expect(detectLanguage('pet mein dard hai')).toBe('hinglish');
    expect(detectLanguage('I have stomach pain')).toBe('english');
  });
});

describe('context rules', () => {
  it('short sore throat + fever → GP; long one → ENT', () => {
    expect(analyzeWithRules('sore throat and fever for two days', 'english').ok && (analyzeWithRules('sore throat and fever for two days', 'english') as { result: { specialist: string } }).result.specialist).toBe('General Physician');
    const long = analyzeWithRules('gale mein dard teen hafte se', 'hinglish');
    expect(long.ok && long.result.specialist).toBe('ENT Specialist');
  });
  it('English grammar for ENT', () => {
    const r = analyzeWithRules('ear pain since 2 days', 'english');
    expect(r.ok && r.result.reason_local).toMatch(/looked after by an ENT Specialist/);
  });
});

describe('new specialties + who is the patient', () => {
  const spec = (text: string, lang: 'english' | 'hinglish' | 'hindi' | 'tamil' = 'hinglish') => {
    const r = analyzeWithRules(text, lang);
    return r.ok ? r.result.specialist : 'NONE';
  };
  it('teeth → Dentist', () => {
    expect(spec('do din se daant mein dard hai')).toBe('Dentist');
    expect(spec('பல் வலி', 'tamil')).toBe('Dentist');
  });
  it('animal → Veterinarian, even without a known symptom', () => {
    expect(spec('meri gaay ko do din se bukhar hai')).toBe('Veterinarian');
    expect(spec('my dog is not eating', 'english')).toBe('Veterinarian');
    expect(spec('என் மாடு சாப்பிடவில்லை', 'tamil')).toBe('Veterinarian');
  });
  it('dog bite → the human sees a doctor, not a vet', () => {
    expect(spec('kutte ne kaata hai')).toBe('General Physician');
  });
  it('child + fever/cough → Pediatrician; child + toothache stays Dentist', () => {
    expect(spec('mere bachche ko teen din se khansi aur bukhar hai')).toBe('Pediatrician');
    expect(spec('बच्चे के दांत में दर्द है', 'hindi')).toBe('Dentist');
  });
  it('sugar / thyroid → Endocrinologist; piles → Surgeon; sprain → Physio', () => {
    expect(spec('sugar badh gaya hai')).toBe('Endocrinologist');
    expect(spec('bawaseer ki problem hai')).toBe('General Surgeon');
    expect(spec('pair mein moch aa gayi')).toBe('Physiotherapist');
  });
});

describe('child by stated age', () => {
  const spec = (text: string) => { const r = analyzeWithRules(text, 'hinglish'); return r.ok ? r.result.specialist : 'NONE'; };
  it('"mere 6 saal ke bete ko bukhar aur khansi" → Pediatrician', () => {
    expect(spec('mere 6 saal ke bete ko do din se bukhar aur khansi hai')).toBe('Pediatrician');
  });
  it('"my 4 year old has fever" → Pediatrician; "my 40 year old husband" → GP', () => {
    expect(spec('my 4 year old has fever since yesterday')).toBe('Pediatrician');
    expect(spec('my 40 year old husband has fever since yesterday')).toBe('General Physician');
  });
});

describe('everyday English phrasing', () => {
  it.each([
    ['my tooth hurts', 'Dentist'],
    ['my stomach hurts since yesterday', 'Gastroenterologist'],
    ['my ear hurts', 'ENT Specialist'],
  ])('%s → %s', (text, spec) => {
    for (const lang of ['english', 'hinglish'] as const) {
      const r = analyzeWithRules(text, lang);
      expect(r.ok && r.result.specialist).toBe(spec);
    }
  });
});

describe('punctuation inside Indian-script sentences', () => {
  it('still understands Hindi when words touch punctuation (the chat joins turns with ". ")', () => {
    for (const t of ['सिर में दर्द. दो दिन से, बहुत तेज़', 'सिर में दर्द, दो दिन से', 'पेट में दर्द. तीन दिन से']) {
      const r = analyzeWithRules(t, 'hindi');
      expect(r.ok, t).toBe(true);
      if (r.ok) expect(r.result.duration, t).not.toBeNull();
    }
  });
  it('keeps every symptom across sentences', () => {
    const r = analyzeWithRules('सिर में दर्द. बुखार', 'hindi');
    expect(r.ok && r.result.symptoms).toEqual(expect.arrayContaining(['headache', 'fever']));
  });
});

describe('long natural sentences', () => {
  it('duration and severity words inside a complaint do not hide it', () => {
    const cases: [string, string][] = [
      ['mere daant mein teen din se bahut tez dard hai', 'Dentist'],
      ['mere pet mein do hafte se bahut zyada dard ho raha hai', 'Gastroenterologist'],
    ];
    for (const [t, spec] of cases) {
      const r = analyzeWithRules(t, 'hinglish');
      expect(r.ok && r.result.specialist, t).toBe(spec);
    }
  });
  it('"but / fine" ends a clause, so a healthy body part is not reported', () => {
    const r = analyzeWithRules('pet theek hai lekin kal se sar mein dard', 'hinglish');
    expect(r.ok && r.result.symptoms).toEqual(['headache']);
  });
});
