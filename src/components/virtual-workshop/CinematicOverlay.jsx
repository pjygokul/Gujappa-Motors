import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  X,
  ArrowRight,
  Info,
  Repeat,
  Clapperboard,
} from 'lucide-react';

/**
 * Sleek film-style letterbox HUD for Cinematic Mode.
 * Supports keyboard shortcuts: Space (Play/Pause), Left/Right (Prev/Next), Esc (Exit).
 */
export function CinematicOverlay({
  active,
  facilityLabel,
  stops,
  currentIndex,
  paused,
  autoChain,
  onTogglePause,
  onPrev,
  onNext,
  onJumpTo,
  onToggleAutoChain,
  onEnterFacility,
  onOpenZone,
  onExit,
}) {
  const stop = stops[currentIndex] || stops[0];

  useEffect(() => {
    if (!active) return;
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        onTogglePause();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active, onTogglePause, onNext, onPrev, onExit]);

  return (
    <AnimatePresence>
      {active && stop && (
        <>
          {/* Subtle Top Letterbox Bar */}
          <motion.div
            key="cinematic-top-bar"
            initial={{ y: '-100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-12 items-center justify-between bg-gradient-to-b from-[#061D3D]/90 via-[#061D3D]/65 to-transparent px-4 sm:h-14 sm:px-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-[#F58220]" />
              <span className="inline-flex items-center gap-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-white sm:text-[11px]">
                <Clapperboard className="h-3.5 w-3.5 text-[#F58220]" />
                <span>Cinematic Mode</span>
              </span>
              <span className="hidden text-white/35 sm:inline">|</span>
              <span className="hidden font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-200 sm:inline">
                {facilityLabel}
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleAutoChain}
                title="Automatically continue into the next GUJAPPA business unit when this tour finishes"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-heading text-[9.5px] font-bold uppercase tracking-[0.1em] backdrop-blur-md transition-colors ${
                  autoChain
                    ? 'border-[#F58220] bg-[#F58220] text-white'
                    : 'border-white/25 bg-[#092D63]/80 text-slate-200 hover:border-[#F58220] hover:text-white'
                }`}
              >
                <Repeat className="h-3 w-3" />
                <span className="hidden sm:inline">
                  {autoChain ? 'All Businesses: On' : 'All Businesses: Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/60 px-3 py-1 font-heading text-[9.5px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-md transition-colors hover:border-red-400 hover:bg-red-600"
              >
                <X className="h-3 w-3" />
                <span>Exit</span>
              </button>
            </div>
          </motion.div>

          {/* Bottom Cinematic Gradient + Caption & Controls */}
          <motion.div
            key="cinematic-bottom-bar"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#061D3D]/95 via-[#061D3D]/80 to-transparent px-4 pb-4 pt-12 sm:px-6 sm:pb-5"
          >
            <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              {/* Animated Subtitle Card */}
              <div className="pointer-events-auto max-w-xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={stop.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#F58220] px-2 py-0.5 font-heading text-[10px] font-bold tracking-[0.1em] text-white">
                        {String(currentIndex + 1).padStart(2, '0')} /{' '}
                        {String(stops.length).padStart(2, '0')}
                      </span>
                      <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F58220]">
                        {stop.eyebrow}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-heading text-lg font-extrabold leading-tight text-white sm:text-2xl">
                      {stop.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200/95 sm:text-sm">
                      {stop.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {stop.facilityTarget && (
                        <button
                          type="button"
                          onClick={() => onEnterFacility(stop.facilityTarget)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#F58220] px-3.5 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-white shadow transition-colors hover:bg-[#DA6800]"
                        >
                          <span>Enter This Business</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      {stop.zoneId && (
                        <button
                          type="button"
                          onClick={() => onOpenZone(stop.zoneId)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-sm transition-colors hover:border-[#F58220] hover:bg-[#F58220]"
                        >
                          <Info className="h-3 w-3" />
                          <span>Section Details</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Playback Controls */}
              <div className="pointer-events-auto flex flex-col items-start gap-2 sm:items-end">
                <div className="flex items-center gap-2 rounded-full border border-white/20 bg-[#092D63]/90 p-1.5 shadow-xl backdrop-blur-md">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous section"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onTogglePause}
                    aria-label={paused ? 'Resume cinematic tour' : 'Pause cinematic tour'}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F58220] text-white shadow-md transition-colors hover:bg-[#DA6800]"
                  >
                    {paused ? (
                      <Play className="ml-0.5 h-4 w-4" />
                    ) : (
                      <Pause className="h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next section"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>

                {/* Clickable Step Dots */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {stops.map((s, idx) => {
                    const isCurrent = idx === currentIndex;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onJumpTo(idx)}
                        aria-label={`Go to ${s.title}`}
                        title={s.title}
                        className={`h-1.5 rounded-full transition-all ${
                          isCurrent
                            ? 'w-7 bg-[#F58220]'
                            : idx < currentIndex
                              ? 'w-2 bg-white/60 hover:bg-white'
                              : 'w-2 bg-white/25 hover:bg-white/60'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Subtle Auto-Advance Progress Line */}
            <div className="mx-auto mt-3 h-[2px] max-w-5xl overflow-hidden rounded-full bg-white/15">
              <motion.div
                key={`${stop.id}-${paused ? 'paused' : 'play'}`}
                initial={{ scaleX: paused ? 1 : 0 }}
                animate={{ scaleX: paused ? 1 : 1 }}
                transition={
                  paused
                    ? { duration: 0 }
                    : { duration: (stop.durationMs || 4800) / 1000, ease: 'linear' }
                }
                style={{ transformOrigin: '0% 50%' }}
                className={`h-full w-full ${paused ? 'bg-white/40' : 'bg-[#F58220]'}`}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
