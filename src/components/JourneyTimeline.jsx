import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { JOURNEY_MILESTONES } from '../data/history';
import { SectionHeading } from './SectionHeading';

export function JourneyTimeline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = JOURNEY_MILESTONES[activeIndex];

  const handlePrev = () =>
    setActiveIndex((prev) => (prev === 0 ? JOURNEY_MILESTONES.length - 1 : prev - 1));
  const handleNext = () =>
    setActiveIndex((prev) => (prev === JOURNEY_MILESTONES.length - 1 ? 0 : prev + 1));

  return (
    <section id="our-journey" className="border-y border-gujappa-border bg-white py-20 lg:py-28">
      <div className="container-gujappa">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Our Journey"
            title="FROM A SMALL BEGINNING TO A COMPLETE AUTOMOTIVE DESTINATION."
            description="Every stage of GUJAPPA's growth reflects steady expansion rooted in Pudukkottai, Tamil Nadu."
          />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous milestone"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-gujappa-border bg-white text-gujappa-navy transition-colors hover:border-gujappa-orange hover:bg-gujappa-orange-soft hover:text-gujappa-orange"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next milestone"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-gujappa-border bg-white text-gujappa-navy transition-colors hover:border-gujappa-orange hover:bg-gujappa-orange-soft hover:text-gujappa-orange"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Desktop Interactive Horizontal Timeline Rail */}
        <div className="relative mt-12 hidden lg:block">
          <div
            className="absolute left-0 right-0 top-[22px] h-[2px] bg-gujappa-border"
            aria-hidden="true"
          />
          <div
            className="absolute left-0 top-[22px] h-[2px] bg-gujappa-orange transition-all duration-500 ease-editorial"
            style={{
              width: `${(activeIndex / (JOURNEY_MILESTONES.length - 1)) * 100}%`,
            }}
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-5 gap-4">
            {JOURNEY_MILESTONES.map((step, idx) => {
              const isActive = idx === activeIndex;
              const isCompleted = idx <= activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="group flex flex-col items-start text-left focus-visible:outline-gujappa-orange"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 font-heading text-xs font-bold transition-all duration-300 ${
                      isActive
                        ? 'scale-110 border-gujappa-orange bg-gujappa-orange text-white shadow-cta'
                        : isCompleted
                        ? 'border-gujappa-orange bg-white text-gujappa-orange'
                        : 'border-gujappa-border bg-white text-gujappa-muted group-hover:border-gujappa-navy'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className={`mt-4 font-heading text-[10px] font-bold uppercase tracking-[0.18em] ${
                      isActive ? 'text-gujappa-orange' : 'text-gujappa-muted'
                    }`}
                  >
                    {step.era}
                  </span>
                  <span
                    className={`mt-1 font-heading text-xs font-bold uppercase tracking-[0.04em] transition-colors ${
                      isActive
                        ? 'text-gujappa-navy'
                        : 'text-gujappa-navy/65 group-hover:text-gujappa-navy'
                    }`}
                  >
                    {step.phase}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Milestone Spotlight Panel (Desktop & Tablet) */}
        <div className="mt-10 hidden overflow-hidden rounded-xl border border-gujappa-border bg-gujappa-silver/50 shadow-card lg:block">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ y: 12, opacity: 0.4 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0.4 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid items-center gap-0 lg:grid-cols-12"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-gujappa-navy lg:col-span-6 lg:aspect-auto lg:h-[380px]">
                <img
                  src={active.image}
                  alt={active.imageAlt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gujappa-navy-deep/70 via-transparent to-transparent" />
                <span className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 rounded bg-gujappa-navy/90 px-3 py-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                  <MapPin className="h-3 w-3 text-gujappa-orange" />
                  <span>Representative Visual · Replace with Archive Photo</span>
                </span>
              </div>

              <div className="p-8 lg:col-span-6 lg:p-12">
                <div className="flex items-center gap-3">
                  <span className="rounded bg-gujappa-orange px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                    {active.era}
                  </span>
                  <span className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-gujappa-navy/75">
                    {active.phase}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-3xl font-bold leading-tight text-gujappa-navy">
                  {active.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                  {active.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {active.detailTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-gujappa-border bg-white px-3 py-1.5 font-heading text-[11px] font-semibold text-gujappa-navy"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile / Tablet Vertical Timeline */}
        <div className="relative mt-10 space-y-6 border-l-2 border-gujappa-orange/35 pl-6 lg:hidden">
          {JOURNEY_MILESTONES.map((step, idx) => (
            <div
              key={step.id}
              className="relative rounded-lg border border-gujappa-border bg-gujappa-silver/40 p-5 shadow-sm"
            >
              <span
                className="absolute -left-[35px] top-5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-gujappa-orange bg-white"
                aria-hidden="true"
              >
                <span className="h-2 w-2 rounded-full bg-gujappa-orange" />
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-gujappa-orange px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                  {step.era}
                </span>
                <span className="font-heading text-xs font-bold uppercase tracking-[0.1em] text-gujappa-navy">
                  0{idx + 1} · {step.phase}
                </span>
              </div>
              <h3 className="mt-3 font-heading text-lg font-bold text-gujappa-navy">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gujappa-muted">
                {step.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {step.detailTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-gujappa-border bg-white px-2.5 py-1 font-heading text-[10px] font-semibold text-gujappa-navy"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-[11px] text-gujappa-muted">
          * Historical launch dates for individual divisions are intentionally omitted where
          unconfirmed. Supply authentic archive photos to replace representative imagery.
        </p>
      </div>
    </section>
  );
}
