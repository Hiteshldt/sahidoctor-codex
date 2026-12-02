'use client';

import { useEffect, useState } from 'react';
import type { Language, UserAccount } from '@/types';
import { t } from '@/lib/i18n';
import { META } from '@/lib/languages';
import Logo from './Logo';
import type { Tab } from './TabBar';
import { Icon, SosButton, type IconName } from './ui';

interface Props {
  lang: Language;
  active: Tab | null;
  user: UserAccount | null;
  badge?: number;
  searchQuery: string;
  onTab: (t: Tab) => void;
  onLang: () => void;
  onLogin: () => void;
  onSearch: (q: string) => void;
  onEmergency: () => void;
}

const NAV: [Tab, IconName, 'tabHome' | 'findDoctors' | 'tabBookings' | 'tabProfile'][] = [
  ['home', 'home', 'tabHome'],
  ['doctors', 'stethoscope', 'findDoctors'],
  ['bookings', 'calendar', 'tabBookings'],
  ['profile', 'user', 'tabProfile'],
];

/** Desktop web header (≥1024px): logo · language · search · account, then a nav row. Mobile uses the tab bar. */
export default function DesktopHeader({ lang, active, user, badge, searchQuery, onTab, onLang, onLogin, onSearch, onEmergency }: Props) {
  const [q, setQ] = useState(searchQuery);
  useEffect(() => setQ(searchQuery), [searchQuery]);
  return (
    <header className="no-print hidden shrink-0 border-b border-line bg-white lg:block">
      <div className="app-gutter mx-auto flex h-[60px] max-w-6xl items-center gap-4">
        <button onClick={() => onTab('home')} className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg" aria-label="SahiDoctor home">
          <Logo size={36} />
          <span className="text-[20px] font-bold tracking-tight">
            Sahi<span className="text-brand">Doctor</span>
          </span>
        </button>
        <span className="h-8 w-px bg-line" />
        <button onClick={onLang} className="min-h-11 shrink-0 rounded-lg px-1 text-left leading-tight" aria-label="Change language">
          <span className="block text-[11.5px] text-muted">{t('language', lang)}</span>
          <span className="flex items-center gap-1 text-[14px] font-bold">
            {META[lang].native} <Icon name="down" className="h-3.5 w-3.5 text-muted" />
          </span>
        </button>
        <form
          className="mx-auto flex h-11 w-full max-w-md items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 focus-within:border-brand focus-within:bg-white"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch(q.trim());
          }}
        >
          <Icon name="search" className="h-4 w-4 text-muted" />
          <input aria-label={t('searchDoctors', lang)} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchDoctors', lang)} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted" />
        </form>
        {user ? (
          <button onClick={() => onTab('profile')} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-canvas">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[15px] font-bold text-white">{user.name.slice(0, 1).toUpperCase()}</span>
            <span className="max-w-[120px] truncate text-[14px] font-semibold">{user.name.split(' ')[0]}</span>
          </button>
        ) : (
          <button onClick={onLogin} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-brand px-4 text-[14px] font-semibold text-brand hover:bg-brand-soft">
            <Icon name="user" className="h-4 w-4" /> {t('login', lang)}
          </button>
        )}
      </div>
      <nav className="app-gutter mx-auto flex max-w-6xl items-center gap-1" aria-label="Main">
        {NAV.map(([id, icon, key]) => {
          const on = id === active;
          return (
            <button key={id} onClick={() => onTab(id)} aria-current={on ? 'page' : undefined} className={`relative inline-flex h-11 items-center gap-1.5 px-3 text-[14px] font-semibold ${on ? 'text-brand' : 'text-ink/70 hover:text-ink'}`}>
              <Icon name={icon} className="h-4 w-4" /> {t(key, lang)}
              {id === 'bookings' && !!badge && <span className="rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">{badge}</span>}
              {on && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />}
            </button>
          );
        })}
        <a href="/partner" target="_blank" rel="noopener" className="ml-auto inline-flex h-11 items-center gap-1.5 px-3 text-[13.5px] font-semibold text-muted hover:text-ink">
          <Icon name="building" className="h-4 w-4" /> {t('forClinics', lang)}
        </a>
        <div className="ml-1 py-1"><SosButton onClick={onEmergency} label={t('emergency', lang)} /></div>
      </nav>
    </header>
  );
}
