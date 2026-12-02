'use client';

import { createContext, useContext, useEffect, useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';

// ── Icons (Lucide-style strokes, inlined: no icon dependency) ──────────────
const PATHS = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  sliders: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/>',
  restart: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  speaker: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  keyboard: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
  sparkles: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  print: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  pin: '<path d="M20 10c0 5-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.53l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  stethoscope: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
  send: '<path d="M14.54 21.69a.5.5 0 0 0 .94-.02l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.02.94l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/>',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = 'h-5 w-5', strokeWidth = 2 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      dangerouslySetInnerHTML={{ __html: PATHS[name] }}
    />
  );
}

// ── Buttons ────────────────────────────────────────────────────────────────
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'whatsapp' | 'white';
type Size = 'md' | 'lg';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-line bg-white text-ink hover:bg-canvas',
  ghost: 'text-brand hover:bg-brand-soft',
  danger: 'bg-danger text-white hover:brightness-95',
  whatsapp: 'bg-whatsapp text-white hover:brightness-95',
  white: 'bg-white text-ink hover:bg-white/90',
};
const SIZES: Record<Size, string> = {
  md: 'min-h-11 px-4 text-[14.5px]',
  lg: 'min-h-[52px] px-5 text-[16px]',
};
const BASE = 'inline-flex items-center justify-center gap-2 rounded-xl text-center font-semibold leading-snug transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-40';

type BtnProps = { variant?: Variant; size?: Size };

export function Button({ variant = 'primary', size = 'lg', className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & BtnProps) {
  return (
    <button {...rest} className={`${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function LinkButton({ variant = 'primary', size = 'lg', className = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & BtnProps) {
  return (
    <a {...rest} className={`${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}>
      {children}
    </a>
  );
}

export function IconButton({ icon, label, onClick, className = '', active }: { icon: IconName; label: string; onClick: () => void; className?: string; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      type="button"
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition active:scale-95 ${active ? 'bg-brand text-white' : 'border border-line bg-white text-ink hover:bg-canvas'} ${className}`}
    >
      <Icon name={icon} />
    </button>
  );
}

/** Stacked icon + label button for bottom action bars. */
export function ActionTile({ icon, label, onClick, href, tone = 'default' }: { icon: IconName; label: string; onClick?: () => void; href?: string; tone?: 'default' | 'whatsapp' | 'brand' }) {
  const color = tone === 'whatsapp' ? 'bg-whatsapp/10 text-whatsapp' : tone === 'brand' ? 'bg-brand text-white' : 'bg-canvas text-ink';
  const inner = (
    <>
      <span className={`grid h-12 w-12 place-items-center rounded-2xl ${color}`}><Icon name={icon} className="h-[22px] w-[22px]" /></span>
      <span className="text-[13px] font-semibold text-ink">{label}</span>
    </>
  );
  const cls = 'flex flex-1 flex-col items-center gap-1.5 rounded-2xl py-1 transition active:scale-95';
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
  ) : (
    <button onClick={onClick} className={cls}>{inner}</button>
  );
}

// ── Layout ─────────────────────────────────────────────────────────────────
export function TopBar({ left, title, right }: { left?: ReactNode; title?: ReactNode; right?: ReactNode }) {
  return (
    <header className="pt-safe app-gutter no-print relative z-10 flex min-h-[60px] shrink-0 items-center gap-2 border-b border-line/70 bg-white">
      <div className="flex min-w-11 items-center">{left}</div>
      <div className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold">{title}</div>
      <div className="flex min-w-11 items-center justify-end gap-2">{right}</div>
    </header>
  );
}

// ── Page frame ─────────────────────────────────────────────────────────────
/** Set once by the app shell: how wide this screen's content is on desktop, and the site footer (tab pages). */
export const LayoutContext = createContext<{ width: string; footer: ReactNode }>({ width: 'max-w-6xl', footer: null });

/** The one scroll area every screen uses: content at the screen's width, then the full-width site footer. */
export function Scroll({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { width, footer } = useContext(LayoutContext);
  return (
    <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
      <div className={`app-gutter mx-auto w-full pb-5 pt-3 lg:pb-8 lg:pt-5 ${width} ${className}`}>{children}</div>
      {footer}
    </div>
  );
}

export function BottomBar({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { width } = useContext(LayoutContext);
  return (
    <div className={`pb-safe app-gutter no-print shrink-0 border-t border-line bg-white/95 pt-2.5 backdrop-blur lg:py-3 ${className}`}>
      <div className={`mx-auto w-full ${width}`}>{children}</div>
    </div>
  );
}

export function Sheet({ open, onClose, title, children, corner = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; corner?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const dialog = panel.current;
    if (dialog && !dialog.contains(opener)) dialog.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className={`absolute inset-0 z-50 flex flex-col justify-end ${corner ? 'lg:items-end lg:p-6' : 'lg:items-center lg:justify-center'}`}>
      <div aria-hidden="true" onClick={onClose} className="fade-in absolute inset-0 bg-black/35 backdrop-blur-[2px]" />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="sheet-up pb-safe app-gutter relative max-h-[85%] w-full overflow-y-auto rounded-t-[24px] bg-white pt-2.5 outline-none lg:w-[460px] lg:rounded-2xl lg:pb-5 lg:pt-4 lg:shadow-2xl"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
          }
          if (event.key !== 'Tab') return;
          const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])'));
          const first = controls[0];
          const last = controls.at(-1);
          if (event.shiftKey && (document.activeElement === first || document.activeElement === event.currentTarget)) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-line lg:hidden" />
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">{title}</h2>
          <IconButton icon="close" label="Close" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' | 'error' }) {
  const cls = tone === 'error' ? 'bg-red-50 text-red-800' : tone === 'warn' ? 'bg-amber-50 text-amber-900' : 'bg-sky-50 text-sky-900';
  return <div role="status" className={`fade-in rounded-2xl px-4 py-3 text-[15px] font-medium ${cls}`}>{children}</div>;
}

// ── Design system: page structure ──────────────────────────────────────────
// One hierarchy everywhere: PageHeader (h1) → SectionHeader (h2) → Card → rows/text.

/** Scrollable page body with the standard gutters and vertical rhythm; optional sticky bottom bar. */
export function Page({ children, bottom, className = '' }: { children: ReactNode; bottom?: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Scroll className={`space-y-4 lg:space-y-5 ${className}`}>{children}</Scroll>
      {bottom && <BottomBar>{bottom}</BottomBar>}
    </div>
  );
}

export function PageHeader({ title, subtitle, overline, action }: { title: ReactNode; subtitle?: ReactNode; overline?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
      <div className="min-w-0">
        {overline && <p className="mb-1 text-[11.5px] font-bold uppercase tracking-[.08em] text-brand">{overline}</p>}
        <h1 className="text-[22px] font-bold leading-tight tracking-tight lg:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-[13.5px] text-muted lg:text-[14.5px]">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function SectionHeader({ title, action, onAction }: { title: ReactNode; action?: string; onAction?: () => void }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <h2 className="text-[17px] font-bold tracking-tight lg:text-[19px]">{title}</h2>
      {action && onAction && (
        <button onClick={onAction} className="inline-flex min-h-10 shrink-0 items-center gap-0.5 rounded-md text-[13.5px] font-semibold text-brand hover:underline">
          {action} <Icon name="right" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function Card({ children, className = '', padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return <section className={`rounded-xl border border-line bg-white ${padded ? 'p-4' : ''} ${className}`}>{children}</section>;
}

type Tone = 'brand' | 'success' | 'warn' | 'danger' | 'neutral' | 'info';
const TONES: Record<Tone, string> = {
  brand: 'bg-brand-soft text-brand-dark',
  success: 'bg-emerald-50 text-emerald-700',
  warn: 'bg-amber-50 text-amber-800',
  danger: 'bg-red-50 text-danger',
  neutral: 'bg-slate-100 text-slate-600',
  info: 'bg-sky-50 text-sky-700',
};
export function Badge({ tone = 'neutral', children, className = '' }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11.5px] font-bold ${TONES[tone]} ${className}`}>{children}</span>;
}

/** Settings-style row: icon tile · label (+ hint) · value · chevron. */
export function ListRow({ icon, label, hint, value, onClick, href, tone = 'brand', chevron = true }: { icon: IconName; label: string; hint?: string; value?: ReactNode; onClick?: () => void; href?: string; tone?: 'brand' | 'danger'; chevron?: boolean }) {
  const inner = (
    <>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${tone === 'danger' ? 'bg-red-50 text-danger' : 'bg-brand-soft text-brand'}`}>
        <Icon name={icon} className="h-[19px] w-[19px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] font-semibold ${tone === 'danger' && !chevron ? 'text-danger' : ''}`}>{label}</span>
        {hint && <span className="block truncate text-[12.5px] text-muted">{hint}</span>}
      </span>
      {value !== undefined && <span className="shrink-0 text-[13px] font-medium text-muted">{value}</span>}
      {chevron && <Icon name="right" className="h-4 w-4 shrink-0 text-slate-300" />}
    </>
  );
  const cls = 'flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-canvas/70 active:bg-canvas';
  return (
    <li className="border-b border-line last:border-0">
      {href ? <a href={href} target="_blank" rel="noopener" className={cls}>{inner}</a> : <button onClick={onClick} className={cls}>{inner}</button>}
    </li>
  );
}

export function EmptyState({ image, title, sub, action }: { image?: string; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image && <img src={image} alt="" className="mb-6 w-52 max-w-[65%]" />}
      <h2 className="text-[19px] font-bold">{title}</h2>
      {sub && <p className="mt-1.5 max-w-sm text-[14px] text-muted">{sub}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function EmergencyBanner({ title, sub, callLabel, onMore }: { title: string; sub: string; callLabel: string; onMore: () => void }) {
  return (
    <section className="flex min-w-0 items-center gap-2 rounded-xl border border-danger/20 bg-danger-soft px-3 py-2">
      <button onClick={onMore} className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left">
        <Icon name="alert" className="h-5 w-5 shrink-0 text-danger-ink" />
        <span className="min-w-0">
          <span className="flex items-center gap-0.5 text-[14px] font-bold leading-tight text-danger-ink">{title}<Icon name="right" className="h-4 w-4 shrink-0" /></span>
          <span className="mt-0.5 block text-[12.5px] leading-snug text-ink/75">{sub}</span>
        </span>
      </button>
      <a href="tel:108" className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-danger/20 bg-white px-2.5 text-[13px] font-bold text-danger-ink hover:border-danger/50 active:scale-95">
        <Icon name="phone" className="h-4 w-4" /> {callLabel} 108
      </a>
    </section>
  );
}

/** Compact red SOS pill for headers. */
export function SosButton({ onClick, label = 'SOS' }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} aria-label="Emergency" className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-danger/20 bg-danger-soft px-2.5 text-[13px] font-bold text-danger-ink hover:border-danger/50 active:scale-95">
      <Icon name="alert" className="h-4 w-4" strokeWidth={2.4} /> {label}
    </button>
  );
}
