import React, { useState } from 'react';

/**
 * Reusable logo drop-in tile for insurance partners and product/accessory brands.
 * Displays the real logo automatically when supplied, or a clean labelled slot
 * without fabricating brand names or trademark recreations.
 */
export function PartnerLogoSlot({ src, label, theme = 'light' }) {
  const [failed, setFailed] = useState(false);
  const isDark = theme === 'dark';

  if (!failed) {
    return (
      <div
        className={`flex h-24 items-center justify-center rounded-lg border p-4 transition-all ${
          isDark
            ? 'border-white/15 bg-white shadow-sm'
            : 'border-gujappa-border bg-white shadow-sm hover:border-gujappa-orange/50'
        }`}
      >
        <img
          src={src}
          alt={label}
          loading="lazy"
          onError={() => setFailed(true)}
          className="max-h-14 w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex h-24 flex-col items-center justify-center rounded-lg border border-dashed px-3 text-center ${
        isDark
          ? 'border-white/25 bg-white/[0.04] text-slate-300'
          : 'border-gujappa-navy/20 bg-gujappa-silver/50 text-gujappa-muted'
      }`}
    >
      <span
        className={`font-heading text-[10px] font-bold uppercase tracking-[0.14em] ${
          isDark ? 'text-gujappa-orange' : 'text-gujappa-navy'
        }`}
      >
        Logo Slot
      </span>
      <span className="mt-1 text-[11px] leading-tight">{label}</span>
    </div>
  );
}
