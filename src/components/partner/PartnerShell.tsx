'use client';

import type { ReactNode } from 'react';
import Logo from '../Logo';
import { Icon, type IconName } from '../ui';

export interface NavItem<T extends string> {
  id: T;
  icon: IconName;
  label: string;
  badge?: number;
}

interface Props<T extends string> {
  roleLabel: string;
  identity: { title: string; sub: string; avatar: ReactNode };
  nav: NavItem<T>[];
  active: T;
  onNav: (id: T) => void;
  onLogout: () => void;
  toast: string | null;
  children: ReactNode;
}

/** Partner app frame: left sidebar on desktop; top bar + bottom tabs on phones. */
export default function PartnerShell<T extends string>({ roleLabel, identity, nav, active, onNav, onLogout, toast, children }: Props<T>) {
  return (
    <div className="flex h-dvh bg-canvas">
      {/* ── desktop sidebar ── */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-line bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
          <Logo size={34} />
          <span className="leading-tight">
            <span className="block text-[16px] font-bold">SahiDoctor</span>
            <span className="block text-[11.5px] font-bold uppercase tracking-wider text-brand">{roleLabel}</span>
          </span>
        </div>
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          {identity.avatar}
          <span className="min-w-0">
            <span className="block truncate text-[14.5px] font-bold">{identity.title}</span>
            <span className="block truncate text-[12.5px] text-muted">{identity.sub}</span>
          </span>
        </div>
        <nav className="flex-1 space-y-1 p-3" aria-label="Workspace">
          {nav.map((n) => {
            const on = n.id === active;
            return (
              <button key={n.id} onClick={() => onNav(n.id)} aria-current={on ? 'page' : undefined} className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[14.5px] font-semibold transition ${on ? 'bg-brand-soft text-brand-dark' : 'text-ink/75 hover:bg-canvas hover:text-ink'}`}>
                <Icon name={n.icon} className="h-[19px] w-[19px]" /> <span className="flex-1 text-left">{n.label}</span>
                {!!n.badge && <span className="rounded-full bg-brand px-2 text-[11.5px] font-bold text-white">{n.badge}</span>}
              </button>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-line p-3">
          <a href="/" target="_blank" rel="noopener" className="flex h-10 items-center gap-3 rounded-lg px-3 text-[13.5px] font-semibold text-muted hover:bg-canvas hover:text-ink">
            <Icon name="share" className="h-4 w-4" /> Patient app ↗
          </a>
          <button onClick={onLogout} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13.5px] font-semibold text-muted hover:bg-red-50 hover:text-danger">
            <Icon name="logout" className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ── phone top bar ── */}
        <header className="pt-safe app-gutter flex min-h-[60px] shrink-0 items-center gap-2.5 border-b border-line bg-white lg:hidden">
          <Logo size={30} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[14.5px] font-bold">{identity.title}</span>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-brand">{roleLabel}</span>
          </span>
          <button onClick={onLogout} aria-label="Sign out" className="grid h-11 w-11 place-items-center rounded-xl border border-line"><Icon name="logout" className="h-[18px] w-[18px]" /></button>
        </header>

        <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
          <div className="app-gutter mx-auto max-w-6xl pb-5 pt-3 lg:pb-6 lg:pt-4">{children}</div>
        </main>

        {/* ── phone tabs ── */}
        <nav className="pb-safe flex shrink-0 border-t border-line bg-white lg:hidden" aria-label="Workspace">
          {nav.map((n) => {
            const on = n.id === active;
            return (
              <button key={n.id} onClick={() => onNav(n.id)} aria-current={on ? 'page' : undefined} className={`relative flex min-h-11 min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[11px] font-semibold ${on ? 'text-brand-dark' : 'text-muted'}`}>
                <span className={`grid h-7 w-11 place-items-center rounded-lg ${on ? 'bg-brand-soft' : ''}`}><Icon name={n.icon} className="h-5 w-5" strokeWidth={on ? 2.3 : 1.9} /></span>
                <span className="max-w-full truncate px-1">{n.label}</span>
                {!!n.badge && <span className="absolute right-[26%] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">{n.badge}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {toast && (
        <div className="fade-in fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-[14px] font-semibold text-white shadow-xl lg:bottom-8">
          {toast}
        </div>
      )}
    </div>
  );
}
