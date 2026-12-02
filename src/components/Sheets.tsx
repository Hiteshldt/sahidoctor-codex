'use client';

import type { HealthInfo, Language } from '@/types';
import type { SttMode } from '@/hooks/useVoiceInput';
import { t } from '@/lib/i18n';
import { isRegional, LANGUAGE_META, META } from '@/lib/languages';
import { REGIONAL_DEMO, type RegionalLang } from '@/lib/regional';
import demos from '@/data/demoTranscripts.json';
import { Icon, Sheet } from './ui';

export function LanguageSheet({ open, lang, onPick, onClose, onSettings }: { open: boolean; lang: Language; onPick: (l: Language) => void; onClose: () => void; onSettings: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={t('chooseLanguage', lang)}>
      <div className="grid grid-cols-2 gap-2.5 pb-2">
        {LANGUAGE_META.map((m) => {
          const on = m.id === lang;
          return (
            <button
              key={m.id}
              onClick={() => onPick(m.id)}
              className={`relative flex h-[68px] flex-col items-start justify-center rounded-2xl px-4 text-left transition active:scale-[.97] ${on ? 'bg-brand text-white' : 'bg-canvas text-ink'}`}
            >
              <span className="text-[19px] font-bold leading-tight">{m.native}</span>
              <span className={`text-[12px] font-medium ${on ? 'text-white/80' : 'text-muted'}`}>{m.english}</span>
              {on && <Icon name="check" className="absolute right-3 top-3 h-5 w-5" />}
            </button>
          );
        })}
      </div>
      <button onClick={onSettings} className="mx-auto mb-1 mt-2 flex h-11 items-center gap-2 px-3 text-[14px] font-semibold text-muted">
        <Icon name="sliders" className="h-4 w-4" /> {t('settings', lang)}
      </button>
    </Sheet>
  );
}

export function DemoSheet({ open, lang, onPick, onClose }: { open: boolean; lang: Language; onPick: (text: string) => void; onClose: () => void }) {
  const list = isRegional(lang)
    ? [{ id: 'regional', emoji: '🗣️', label: REGIONAL_DEMO[lang as RegionalLang], tag: META[lang].native, transcript: REGIONAL_DEMO[lang as RegionalLang] }, ...demos]
    : demos;
  return (
    <Sheet open={open} onClose={onClose} title={t('demosTitle', lang)}>
      <ul className="flex flex-col gap-2 pb-2">
        {list.map((d) => (
          <li key={d.id}>
            <button
              onClick={() => onPick(d.transcript)}
              className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition active:scale-[.98] ${d.id === 'chest' ? 'bg-red-50' : 'bg-canvas'}`}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[22px]" aria-hidden>{d.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-semibold">{d.label}</span>
                <span className={`text-[12px] font-semibold ${d.id === 'chest' ? 'text-danger' : 'text-muted'}`}>{d.tag}</span>
              </span>
              <Icon name="right" className="h-5 w-5 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

const STT_NAME: Record<NonNullable<HealthInfo['stt']>, string> = {
  sarvam: 'Sarvam AI (Indian languages)',
  'local-whisper': 'Self-hosted Whisper',
  openai: 'OpenAI transcription',
  gemini: 'Gemini audio',
};

export interface SettingsProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  health: HealthInfo | null;
  sttMode: SttMode | null;
  preferred: SttMode | 'auto';
  onChoose: (m: SttMode | 'auto') => void;
  browserSupported: boolean;
  serverAvailable: boolean;
  voiceName: string | null;
  /** device voices for this language, best first */
  voices: { name: string; natural: boolean }[];
  onPickVoice: (name: string) => void;
}

function Row({ icon, title, value }: { icon: Parameters<typeof Icon>[0]['name']; title: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand"><Icon name={icon} /></span>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">{title}</p>
        <p className="text-[15px] font-semibold leading-snug">{value}</p>
      </div>
    </div>
  );
}

/** Transparent engine panel — what runs on this device, what is optional. */
export function SettingsSheet(p: SettingsProps) {
  const options: [SttMode | 'auto', string, boolean][] = [
    ['auto', 'Auto — best available', true],
    ['browser', `Browser speech${p.browserSupported ? '' : ' (not in this browser)'}`, p.browserSupported],
    ['server', `Server — ${p.health?.stt ? STT_NAME[p.health.stt] : 'key not set'}`, p.serverAvailable],
  ];
  return (
    <Sheet open={p.open} onClose={p.onClose} title={t('settings', p.lang)}>
      <div className="flex flex-col gap-2.5 pb-2">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Speech → text</p>
        <div className="flex flex-col gap-1.5">
          {options.map(([v, label, enabled]) => (
            <button
              key={v}
              disabled={!enabled}
              onClick={() => p.onChoose(v)}
              className={`flex h-12 items-center justify-between rounded-2xl px-4 text-left text-[15px] font-semibold disabled:opacity-40 ${p.preferred === v ? 'bg-brand-soft text-brand-dark ring-1 ring-brand/30' : 'bg-canvas'}`}
            >
              {label}
              {p.preferred === v && <Icon name="check" className="h-5 w-5" />}
            </button>
          ))}
        </div>
        <Row icon="mic" title="Listening with" value={p.sttMode === 'server' ? STT_NAME[p.health?.stt ?? 'sarvam'] : p.sttMode === 'browser' ? `Web Speech · ${META[p.lang].stt}` : 'Typing only'} />
        {p.health?.tts === 'sarvam' ? (
          <Row icon="speaker" title="Speaking with" value="Sarvam Bulbul (natural Indian voices)" />
        ) : p.voices.length ? (
          <>
            <p className="mt-1 text-[13px] font-semibold uppercase tracking-wide text-muted">Voice · tap to hear</p>
            <div className="flex flex-col gap-1.5">
              {p.voices.map((v) => (
                <button
                  key={v.name}
                  onClick={() => p.onPickVoice(v.name)}
                  className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 text-left text-[14.5px] font-semibold ${p.voiceName === v.name ? 'bg-brand-soft text-brand-dark ring-1 ring-brand/30' : 'bg-canvas'}`}
                >
                  <Icon name="speaker" className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{v.name}</span>
                  {v.natural && <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">Natural</span>}
                  {p.voiceName === v.name && <Icon name="check" className="h-5 w-5 shrink-0" />}
                </button>
              ))}
            </div>
          </>
        ) : (
          <Row icon="speaker" title="Speaking with" value={`No ${META[p.lang].english} voice installed — text only`} />
        )}
        <Row icon="sparkles" title="Understanding" value={p.health?.llm ? `Hybrid · instant offline rules, ${p.health.llm === 'openrouter' ? 'OpenRouter' : p.health.llm} AI for complex sentences` : 'Built-in offline engine · 11 languages'} />
        <p className="px-1 text-[12px] leading-relaxed text-muted">
          Most natural voices: Microsoft Edge (Natural voices) or Chrome (Google voices). For studio-quality Indian voices, add a SARVAM_API_KEY on the server.
        </p>
      </div>
    </Sheet>
  );
}
