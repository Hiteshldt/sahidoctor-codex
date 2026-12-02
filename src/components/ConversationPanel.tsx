'use client';

import { useEffect, useRef, useState } from 'react';
import type { AnalysisResult, Language } from '@/types';
import type { ChatPhase, ChatTurn } from '@/hooks/useConversation';
import { t, type StringKey } from '@/lib/i18n';
import { META } from '@/lib/languages';
import { normaliseSpecialist } from '@/lib/specialties';
import Logo from './Logo';
import SpecialtyIcon from './SpecialtyIcon';
import { Button, Icon } from './ui';

interface Props {
  lang: Language;
  turns: ChatTurn[];
  phase: ChatPhase;
  handsFree: boolean;
  interim: string;
  level: number;
  canSpeak: boolean;
  suggestions: [label: string, phrase: string][];
  onMic: () => void;
  onSend: (text: string) => void;
  onClose: () => void;
  onLanguage: () => void;
  onStartOver: () => void;
  onSeeDoctors: (r: AnalysisResult) => void;
  onBrief: (r: AnalysisResult) => void;
}

const STATUS: Record<ChatPhase, [StringKey, string]> = {
  listening: ['statusListening', 'bg-danger animate-pulse'],
  thinking: ['statusThinking', 'bg-amber-400 animate-pulse'],
  speaking: ['statusSpeaking', 'bg-brand animate-pulse'],
  idle: ['statusIdle', 'bg-emerald-500'],
};

/**
 * The conversation: chat bubbles + a voice-first composer. Full screen on phones,
 * a docked chat panel (bottom-right) on desktop so the page stays visible.
 */
export default function ConversationPanel(p: Props) {
  const { lang, turns, phase } = p;
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length, phase, p.interim]);

  const last = turns[turns.length - 1];
  /** Nothing said yet → the big mic orb leads; afterwards it's a normal chat. */
  const fresh = !turns.some((x) => x.role === 'user');
  const showSuggestions = phase === 'idle' && (fresh || last?.kind === 'error');
  const send = () => {
    if (!draft.trim()) return;
    p.onSend(draft);
    setDraft('');
  };
  const [statusKey, dot] = STATUS[phase];

  return (
    <>
    {/* desktop: dim the page behind the centred chat; click outside to close */}
    <div aria-hidden onClick={p.onClose} className="fade-in absolute inset-0 z-40 hidden bg-[#0b1b1a]/30 backdrop-blur-[2px] lg:block" />
    <div
      role="dialog"
      aria-modal
      aria-label={t('talkTitle', lang)}
      className="fade-in absolute inset-0 z-40 flex flex-col bg-white lg:inset-auto lg:bottom-6 lg:left-1/2 lg:h-[min(700px,calc(100dvh-48px))] lg:w-[460px] lg:-translate-x-1/2 lg:overflow-hidden lg:rounded-3xl lg:shadow-[0_30px_80px_-24px_rgba(11,27,26,.55)]"
    >
      {/* ── header ── */}
      <header className="pt-safe shrink-0 bg-[linear-gradient(135deg,#0e7c70_0%,#0a5c54_100%)] text-white">
        <div className="flex h-16 items-center gap-3 px-4">
          <span className="relative">
            <Logo size={38} />
            <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-[#0b6a60] ${dot}`} />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[16px] font-bold">SahiDoctor</p>
            <p className="truncate text-[12.5px] text-white/80" aria-live="polite">
              {t(statusKey, lang)}
            </p>
          </div>
          <button onClick={p.onLanguage} className="inline-flex h-9 items-center gap-1 rounded-lg bg-white/15 px-2.5 text-[13px] font-semibold hover:bg-white/25" aria-label={t('language', lang)}>
            <Icon name="globe" className="h-4 w-4" /> <span className="max-w-[70px] truncate">{META[lang].native}</span>
          </button>
          <button onClick={p.onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-lg bg-white/15 hover:bg-white/25">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* ── messages ── */}
      <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto bg-canvas/60 px-4 py-4">
        {turns.map((turn) => (
          <Bubble key={turn.id} turn={turn} lang={lang} onSeeDoctors={p.onSeeDoctors} onBrief={p.onBrief} onStartOver={p.onStartOver} />
        ))}
        {fresh && phase !== 'thinking' && (
          <div className="flex flex-col items-center py-6 text-center">
            <button onClick={p.onMic} disabled={!p.canSpeak} aria-label={phase === 'listening' ? t('tapToStop', lang) : t('tapToSpeak', lang)} className="relative grid h-28 w-28 place-items-center rounded-full disabled:opacity-50">
              <span className={`absolute inset-0 rounded-full ${phase === 'listening' ? 'bg-danger/15' : 'bg-brand/10'} transition-transform duration-150`} style={{ transform: `scale(${1 + Math.min(p.level, 1) * 0.35})` }} />
              <span className={`absolute inset-3 rounded-full ${phase === 'listening' ? 'bg-danger/20' : 'animate-ping bg-brand/15 [animation-duration:2.6s]'}`} />
              <span className={`relative grid h-20 w-20 place-items-center rounded-full text-white shadow-[0_16px_34px_-14px_rgba(14,124,112,.9)] ${phase === 'listening' ? 'bg-danger' : 'bg-[linear-gradient(135deg,#12a091_0%,#0a5c54_100%)]'}`}>
                {phase === 'listening' ? <span className="h-6 w-6 rounded-md bg-white" /> : <Icon name="mic" className="h-9 w-9" strokeWidth={2.2} />}
              </span>
            </button>
            <p className="mt-3 text-[15px] font-bold">{phase === 'listening' ? t('statusListening', lang) : t('tapToSpeak', lang)}</p>
            <p className="mt-0.5 max-w-[90%] text-[12.5px] text-muted">{phase === 'listening' && p.interim ? `“${p.interim}”` : 'हिंदी · English · தமிழ் · বাংলা · తెలుగు · मराठी'}</p>
          </div>
        )}
        {phase === 'listening' && !fresh && (
          <div className="ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-md border border-dashed border-brand/40 bg-white px-3.5 py-2.5 text-[15px] text-ink/70">
            {p.interim || <span className="inline-flex gap-1 align-middle"><Dot /><Dot d=".15s" /><Dot d=".3s" /></span>}
          </div>
        )}
        {phase === 'thinking' && (
          <div className="flex items-end gap-2">
            <Logo size={28} />
            <span className="inline-flex gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3"><Dot /><Dot d=".15s" /><Dot d=".3s" /></span>
          </div>
        )}
        {showSuggestions && (
          <div className="flex flex-wrap gap-2 pt-1">
            {p.suggestions.map(([label, phrase]) => (
              <button key={label} onClick={() => p.onSend(phrase)} className="h-9 rounded-full border border-brand/30 bg-white px-3.5 text-[13.5px] font-semibold text-brand-dark hover:bg-brand-soft">
                {label}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* ── composer ── */}
      <div className="pb-safe shrink-0 border-t border-line bg-white px-3 pt-3">
        {phase === 'listening' ? (
          <button onClick={p.onMic} className="flex w-full items-center gap-3 rounded-2xl bg-brand-soft/70 p-2 pr-4 text-left" aria-label={t('tapToStop', lang)}>
            <span className="relative grid h-14 w-14 shrink-0 place-items-center">
              <span className="absolute inset-0 rounded-full bg-danger/20 transition-transform" style={{ transform: `scale(${1 + Math.min(p.level, 1) * 0.45})` }} />
              <span className="relative grid h-12 w-12 place-items-center rounded-full bg-danger text-white shadow-lg">
                <span className="h-4 w-4 rounded-[4px] bg-white" />
              </span>
            </span>
            <span className="eq flex h-8 flex-1 items-center gap-1 text-brand" aria-hidden>
              {Array.from({ length: 14 }, (_, i) => <span key={i} style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 5) * 0.12}s` }} />)}
            </span>
            <span className="shrink-0 text-right text-[13px] font-bold leading-tight text-brand-dark">
              {t('tapToStop', lang)}
              {p.handsFree && <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-brand">{t('handsFree', lang)}</span>}
            </span>
          </button>
        ) : (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t('typeMessage', lang)}
              aria-label={t('typeMessage', lang)}
              disabled={phase === 'thinking'}
              className="h-12 min-w-0 flex-1 rounded-full border border-line bg-canvas px-4 text-[15px] outline-none transition placeholder:text-slate-400 focus:border-brand focus:bg-white"
            />
            {draft.trim() ? (
              <button type="submit" aria-label={t('send', lang)} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand text-white hover:bg-brand-dark">
                <Icon name="send" className="h-5 w-5" />
              </button>
            ) : (
              <button type="button" onClick={p.onMic} disabled={!p.canSpeak || phase === 'thinking'} aria-label={t('tapToSpeak', lang)} className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_10px_24px_-10px_rgba(14,124,112,.9)] transition hover:bg-brand-dark active:scale-95 disabled:opacity-40">
                <Icon name="mic" className="relative h-6 w-6" strokeWidth={2.3} />
              </button>
            )}
          </form>
        )}
        <p className="py-2 text-center text-[11.5px] text-muted">{t('disclaimer', lang)}</p>
      </div>
    </div>
    </>
  );
}

function Dot({ d = '0s' }: { d?: string }) {
  return <span className="h-2 w-2 animate-bounce rounded-full bg-brand/60" style={{ animationDelay: d }} />;
}

function Bubble({ turn, lang, onSeeDoctors, onBrief, onStartOver }: { turn: ChatTurn; lang: Language; onSeeDoctors: (r: AnalysisResult) => void; onBrief: (r: AnalysisResult) => void; onStartOver: () => void }) {
  if (turn.role === 'user') {
    return <p className="fade-in ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-[15px] leading-snug text-white">{turn.text}</p>;
  }
  if (turn.kind === 'note') {
    return (
      <p className="fade-in mx-auto flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-muted ring-1 ring-line">
        <Icon name="globe" className="h-3.5 w-3.5 text-brand" /> {turn.text}
      </p>
    );
  }
  if (turn.kind === 'result' && turn.result) {
    const r = turn.result;
    const spec = normaliseSpecialist(r.specialist);
    return (
      <div className="fade-in ml-9 rounded-2xl border border-brand/25 bg-white p-4 shadow-[0_12px_28px_-20px_rgba(14,124,112,.7)]">
        <div className="flex items-center gap-3">
          <SpecialtyIcon spec={spec} size={48} />
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[.08em] text-brand">{t('youShouldSee', lang)}</p>
            <p className="text-[19px] font-bold leading-tight">{r.specialist_local}</p>
          </div>
        </div>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink/80">{turn.text}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button size="md" onClick={() => onSeeDoctors(r)}><Icon name="stethoscope" className="h-4 w-4" /> {t('seeDoctors', lang)}</Button>
          <Button size="md" variant="secondary" onClick={() => onBrief(r)}><Icon name="doc" className="h-4 w-4" /> {t('brief', lang)}</Button>
        </div>
        <button onClick={onStartOver} className="mt-2 w-full py-1.5 text-[13px] font-semibold text-muted hover:text-ink">
          <Icon name="restart" className="mr-1 inline h-3.5 w-3.5" /> {t('startOver', lang)}
        </button>
      </div>
    );
  }
  return (
    <div className="fade-in flex items-end gap-2">
      <Logo size={28} />
      <p className={`max-w-[85%] rounded-2xl rounded-bl-md border px-3.5 py-2.5 text-[15px] leading-snug ${turn.kind === 'error' ? 'border-amber-200 bg-amber-50 text-amber-950' : 'border-line bg-white'}`}>{turn.text}</p>
    </div>
  );
}
