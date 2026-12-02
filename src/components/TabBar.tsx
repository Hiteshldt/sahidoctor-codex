'use client';

import type { Language } from '@/types';
import { t } from '@/lib/i18n';
import { Icon, type IconName } from './ui';

export type Tab = 'home' | 'doctors' | 'bookings' | 'profile';

const TABS: [Tab | 'voice', IconName, 'tabHome' | 'tabDoctors' | 'tabVoice' | 'tabBookings' | 'tabProfile'][] = [
  ['home', 'home', 'tabHome'],
  ['doctors', 'stethoscope', 'tabDoctors'],
  ['voice', 'mic', 'tabVoice'],
  ['bookings', 'calendar', 'tabBookings'],
  ['profile', 'user', 'tabProfile'],
];

export default function TabBar({ lang, active, onTab, onVoice, voiceOpen, badge }: { lang: Language; active: Tab; onTab: (t: Tab) => void; onVoice: () => void; voiceOpen: boolean; badge?: number }) {
  return (
    <nav className="no-print shrink-0 border-t border-line bg-white/95 px-1.5 pb-[max(env(safe-area-inset-bottom),8px)] pt-0.5 backdrop-blur lg:hidden" aria-label="Main">
      <ul className="grid grid-cols-5 items-end">
        {TABS.map(([id, icon, key]) => {
          if (id === 'voice') return (
            <li key={id} className="min-w-0">
              <button onClick={onVoice} aria-label={t('speakNow', lang)} aria-haspopup="dialog" aria-expanded={voiceOpen} className="group flex w-full flex-col items-center gap-0.5 rounded-lg pb-1 text-brand-dark">
                <span className="talk-glow relative -mt-5 grid h-14 w-14 place-items-center rounded-full bg-[linear-gradient(135deg,#14b8a6_0%,#0e7c70_55%,#0a5c54_100%)] text-white outline-4 outline-white transition group-active:scale-95">
                  <Icon name={icon} className="h-6 w-6" strokeWidth={2.3} />
                </span>
                <span className="w-full px-0.5 text-center text-[11.5px] font-bold leading-tight break-words">{t(key, lang)}</span>
              </button>
            </li>
          );
          const on = id === active;
          return (
            <li key={id} className="min-w-0">
              <button onClick={() => onTab(id)} aria-current={on ? 'page' : undefined} className="relative flex min-h-11 w-full flex-col items-center gap-0.5 rounded-lg py-1 active:scale-95">
                <span className={`grid h-7 w-11 place-items-center rounded-lg transition ${on ? 'bg-brand-soft text-brand-dark' : 'text-muted'}`}>
                  <Icon name={icon} className="h-[21px] w-[21px]" strokeWidth={on ? 2.3 : 1.9} />
                </span>
                <span className={`w-full px-0.5 text-center text-[11px] leading-tight break-words ${on ? 'font-bold text-brand-dark' : 'font-medium text-muted'}`}>{t(key, lang)}</span>
                {id === 'bookings' && !!badge && (
                  <span className="absolute right-[22%] top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{badge}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
