import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Full-screen brand loader that dynamically forms the official GUJAPPA "G" emblem
 * (public/logos/gujappa-g-mark.png) using 3 precision-aligned SVG mask strokes:
 *   1. Outer circular ring drawing 360°
 *   2. Upper-left sweeping crescent arc
 *   3. Inner crossbar & lower-right "G" curve
 *
 * Uses the original high-resolution transparent PNG so zero distortion or logo
 * recreation occurs.
 */
export function LoadingScreen({ onComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const duration = prefersReducedMotion ? 550 : 2100;
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      if (onComplete) onComplete();
    }, duration);

    const removeTimer = window.setTimeout(() => {
      setRemoved(true);
    }, duration + 550);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
    };
  }, [prefersReducedMotion, onComplete]);

  useEffect(() => {
    const html = document.documentElement;
    if (visible) {
      document.body.style.overflow = 'hidden';
      html.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      html.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      html.style.overflow = '';
    };
  }, [visible]);

  const handleSkip = () => {
    setVisible(false);
    setRemoved(true);
    if (onComplete) onComplete();
  };

  if (removed) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="gujappa-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#061D3D] text-white"
          role="status"
          aria-live="polite"
          aria-label="Loading GUJAPPA Automotive"
        >
          {/* Subtle architectural background grid */}
          <div
            className="bg-automotive-grid pointer-events-none absolute inset-0 opacity-60"
            aria-hidden="true"
          />

          {/* Soft ambient orange glow behind emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 0.4, 0.25], scale: [0.7, 1.05, 1] }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-gujappa-orange/25 blur-3xl sm:h-80 sm:w-80"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col items-center px-6">
            {/* Precision SVG-Masked Forming Animation of the Original G Mark */}
            <motion.div
              initial={{ scale: prefersReducedMotion ? 1 : 0.94 }}
              animate={{ scale: prefersReducedMotion ? 1 : [0.94, 1.02, 1] }}
              transition={{ duration: 1.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-40 w-40 sm:h-48 sm:w-48"
            >
              <svg
                viewBox="0 0 100 100"
                className="h-full w-full overflow-visible drop-shadow-[0_14px_34px_rgba(244,119,0,0.28)]"
                aria-hidden="true"
              >
                <defs>
                  <mask id="gujappa-g-reveal-mask" maskUnits="userSpaceOnUse">
                    <rect x="0" y="0" width="100" height="100" fill="black" />

                    {/* Stroke 1: Outer thin circular ring */}
                    <motion.circle
                      cx="49"
                      cy="50"
                      r="46"
                      fill="none"
                      stroke="white"
                      strokeWidth="9"
                      strokeLinecap="round"
                      transform="rotate(-90 49 50)"
                      initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.95,
                        delay: 0.05,
                        ease: [0.32, 0.72, 0, 1],
                      }}
                    />

                    {/* Stroke 2: Upper-left sweeping crescent arc */}
                    <motion.path
                      d="M 22 66 C 14 48, 19 26, 39 20 C 50 16, 61 19, 71 27"
                      fill="none"
                      stroke="white"
                      strokeWidth="19"
                      strokeLinecap="round"
                      initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.8,
                        delay: prefersReducedMotion ? 0 : 0.28,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />

                    {/* Stroke 3: Inner G curl, horizontal crossbar & lower-right tail */}
                    <motion.path
                      d="M 60 59 C 49 65, 36 61, 36 50 C 36 41, 43 39, 54 39 L 73 39 C 77 51, 74 66, 60 75 C 48 82, 34 81, 24 75"
                      fill="none"
                      stroke="white"
                      strokeWidth="18"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.95,
                        delay: prefersReducedMotion ? 0 : 0.5,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />

                    {/* Final solid safety lock-in so 100% of original emblem pixels shine */}
                    <motion.rect
                      x="0"
                      y="0"
                      width="100"
                      height="100"
                      fill="white"
                      initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: 0.25,
                        delay: prefersReducedMotion ? 0 : 1.38,
                      }}
                    />
                  </mask>
                </defs>

                {/* Subtle ghost ring guide so the user anticipates the emblem forming */}
                <circle
                  cx="49"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1.2"
                />

                {/* Original high-resolution GUJAPPA G Mark revealed by the animated mask */}
                <image
                  href="/logos/gujappa-g-mark.png"
                  x="0"
                  y="0"
                  width="100"
                  height="100"
                  preserveAspectRatio="xMidYMid meet"
                  mask="url(#gujappa-g-reveal-mask)"
                />

                {/* Luminous tracer sparkle sweeping around outer ring */}
                {!prefersReducedMotion && (
                  <motion.circle
                    cx="49"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="#FFB156"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray="0.06 0.94"
                    transform="rotate(-90 49 50)"
                    initial={{ pathOffset: 0, opacity: 0.9 }}
                    animate={{ pathOffset: 1, opacity: [0.9, 1, 0] }}
                    transition={{ duration: 0.98, delay: 0.05, ease: [0.32, 0.72, 0, 1] }}
                  />
                )}
              </svg>
            </motion.div>

            {/* Brand Wordmark reveal */}
            <motion.div
              initial={{ opacity: 0.9, y: prefersReducedMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-center"
            >
              <span className="block font-heading text-2xl font-extrabold tracking-[0.22em] text-white sm:text-3xl">
                GUJAPPA
              </span>
              <span className="mt-1.5 block font-heading text-[10px] font-semibold uppercase tracking-[0.28em] text-gujappa-orange sm:text-[11px]">
                Complete Automotive Solutions
              </span>
            </motion.div>

            {/* Sleek progress bar */}
            <div className="mt-7 h-[2px] w-44 overflow-hidden rounded-full bg-white/15 sm:w-52">
              <motion.div
                initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.75,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-gujappa-orange"
              />
            </div>
          </div>

          {/* Discreet Skip button */}
          <button
            type="button"
            onClick={handleSkip}
            className="absolute bottom-6 right-6 rounded-md border border-white/15 px-3.5 py-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300 transition-colors hover:border-gujappa-orange hover:text-white"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
