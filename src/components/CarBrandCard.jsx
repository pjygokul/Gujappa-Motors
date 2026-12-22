import React, { useState } from 'react';

/**
 * Displays a supported automobile manufacturer logo when dropped into
 * public/logos/brands/<slug>.png (or falls back cleanly to a crisp
 * architectural typographic tile — no distorted trademark recreations).
 */
export function CarBrandCard({ brand, compact = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`group flex flex-col items-center justify-center rounded-lg border border-gujappa-border bg-white text-center shadow-sm transition-all duration-200 hover:border-gujappa-orange hover:shadow-card ${
        compact ? 'min-h-[68px] px-3 py-3' : 'min-h-[96px] px-4 py-5'
      }`}
    >
      {!imgFailed ? (
        <>
          <img
            src={brand.logo}
            alt={`${brand.name} logo`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`w-auto object-contain transition-transform duration-200 group-hover:scale-105 ${
              compact ? 'h-7' : 'h-10'
            }`}
          />
          <span
            className={`mt-2 font-heading font-semibold text-gujappa-navy ${
              compact ? 'text-[10px]' : 'text-[11px]'
            }`}
          >
            {brand.name}
          </span>
        </>
      ) : (
        <span
          className={`font-heading font-bold tracking-[0.04em] text-gujappa-navy transition-colors group-hover:text-gujappa-orange ${
            compact ? 'text-[11px]' : 'text-sm'
          }`}
        >
          {brand.name}
        </span>
      )}
    </div>
  );
}
