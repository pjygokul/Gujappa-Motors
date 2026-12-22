import React from 'react';
import { CONTACT_CONFIG } from '../data/contact';

/**
 * Parent brand logo component using the official GUJAPPA "G" emblem
 * (public/logos/gujappa-g-mark.png) everywhere outside GUJAPPA MOTORS.
 *
 * Pass variant="motors" ONLY inside dedicated GUJAPPA MOTORS sections to
 * display the official gujappa-motors-logo.png artwork.
 */
export function Logo({ variant = 'light', className = '' }) {
  if (variant === 'motors') {
    return (
      <div className={`inline-flex items-center rounded-lg bg-white px-4 py-2.5 shadow-sm ${className}`}>
        <img
          src={CONTACT_CONFIG.motorsLogoPath}
          alt="GUJAPPA MOTORS — Official Division Logo"
          className="h-14 w-auto object-contain sm:h-16"
        />
      </div>
    );
  }

  const isDarkSurface = variant === 'dark';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={CONTACT_CONFIG.gMarkPath}
        alt="GUJAPPA — Official Emblem"
        className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-heading text-lg font-extrabold tracking-[0.06em] sm:text-xl ${
            isDarkSurface ? 'text-white' : 'text-gujappa-navy'
          }`}
        >
          GUJAPPA
        </span>
        <span className="mt-0.5 font-heading text-[8.5px] font-semibold uppercase tracking-[0.22em] text-gujappa-orange sm:text-[9px]">
          Automotive Solutions
        </span>
      </div>
    </div>
  );
}
