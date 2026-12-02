'use client';

import type { Language } from '@/types';
import { t } from '@/lib/i18n';
import { Icon } from './ui';

/**
 * Desktop "talk" dock: a pill centred at the bottom of the page — the desktop twin of the
 * centre mic in the phone tab bar. Slides away while the Home hero's own talk button is on screen.
 */
export default function VoiceDock({ lang, show, open, onTalk }: { lang: Language; show: boolean; open: boolean; onTalk: () => void }) {
  return (
    <div className={`no-print pointer-events-none absolute inset-x-0 bottom-5 z-10 hidden justify-center transition duration-300 lg:flex ${show && !open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
      <button
        onClick={onTalk}
        aria-haspopup="dialog"
        aria-expanded={open}
        tabIndex={show && !open ? 0 : -1}
        className={`group flex items-center gap-3 rounded-full border border-line bg-white/95 p-1.5 pr-5 text-left shadow-[0_18px_44px_-18px_rgba(11,27,26,.5)] backdrop-blur transition hover:border-brand/40 active:scale-[.98] ${show && !open ? 'pointer-events-auto' : ''}`}
      >
        <span className="talk-glow relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#14b8a6_0%,#0e7c70_55%,#0a5c54_100%)] text-white">
          <Icon name="mic" className="relative h-[22px] w-[22px]" strokeWidth={2.3} />
        </span>
        <span className="leading-tight">
          <span className="block text-[15px] font-bold text-ink">{t('speakNow', lang)}</span>
          <span className="block text-[12.5px] text-muted">{t('dockSub', lang)}</span>
        </span>
        <span className="eq ml-1 flex h-6 items-center gap-[3px] text-brand/60" aria-hidden>
          <span style={{ height: '40%' }} /><span style={{ height: '90%' }} /><span style={{ height: '60%' }} /><span style={{ height: '100%' }} /><span style={{ height: '50%' }} />
        </span>
      </button>
    </div>
  );
}
