'use client';

import type { Specialist } from '@/types';
import { ASSETS } from '@/lib/assets';
import { SPECIALIST_INFO, SPECIALTY_TINT, specialtySlug } from '@/lib/specialties';

/** Soft tinted tile with the specialty's icon (custom SVG set if provided, emoji otherwise). */
export default function SpecialtyIcon({ spec, size = 44, className = '' }: { spec: Specialist; size?: number; className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-2xl ${className}`}
      style={{ width: size, height: size, background: SPECIALTY_TINT[spec] }}
      aria-hidden
    >
      {ASSETS.customSpecialtyIcons ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/specialties/${specialtySlug(spec)}.${ASSETS.specialtyIconExt}`} alt="" width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} />
      ) : (
        <span style={{ fontSize: size * 0.5, lineHeight: 1 }}>{SPECIALIST_INFO[spec].emoji}</span>
      )}
    </span>
  );
}
