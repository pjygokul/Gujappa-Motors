import React, { useState } from 'react';
import { Car } from 'lucide-react';

/**
 * Displays a supported automobile manufacturer logo when present in
 * public/logos/brands/<slug>.png, a styled "Other Brand Vehicles" tile
 * for the catch-all entry, or a clean typographic fallback.
 */
export function CarBrandCard({ brand, compact = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (brand.isOther) {
    return (
      <div
        className={`group flex flex-col items-center justify-center rounded-lg border border-dashed border-gujappa-navy/35 bg-gujappa-navy/[0.03] text-center shadow-sm transition-all duration-200 hover:border-gujappa-orange hover:bg-white hover:shadow-card ${
          compact ? 'min-h-[68px] px-3 py-3' : 'min-h-[96px] px-4 py-5'
        }`}
      >
        <div
          className={`flex items-center justify-center rounded-full bg-gujappa-orange/10 text-gujappa-orange transition-transform duration-200 group-hover:scale-110 ${
            compact ? 'h-7 w-7' : 'h-9 w-9'
          }`}
        >
          <Car className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        </div>
        <span
          className={`mt-2 font-heading font-bold leading-tight text-gujappa-navy ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          {brand.name}
        </span>
        {brand.subtitle && !compact && (
          <span className="mt-0.5 text-[10px] font-medium text-gujappa-muted">
            {brand.subtitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`group flex flex-col items-center justify-center rounded-lg border border-gujappa-border bg-white text-center shadow-sm transition-all duration-200 hover:border-gujappa-orange hover:shadow-card ${
        compact ? 'min-h-[68px] px-3 py-3' : 'min-h-[96px] px-4 py-5'
      }`}
    >
      {!imgFailed && brand.logo ? (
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
