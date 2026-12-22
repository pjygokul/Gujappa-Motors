import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, MessageCircle, Compass } from 'lucide-react';
import { WorkshopMediaGallery } from './WorkshopMediaGallery';
import { buildWhatsAppUrl } from '../../data/contact';

export function WorkshopInfoPanel({ zone, onClose, onResetOverview }) {
  return (
    <AnimatePresence>
      {zone && (
        <motion.aside
          key={zone.id}
          initial={{ x: '100%', opacity: 0.5 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.5 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="absolute bottom-0 right-0 top-0 z-30 flex w-full max-w-[390px] flex-col border-l border-gujappa-border bg-white/97 shadow-2xl backdrop-blur-md"
          aria-label={`${zone.name} details`}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-gujappa-border bg-[#092D63] p-5 text-white">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#F58220] px-2 py-0.5 font-heading text-[10px] font-bold tracking-[0.12em] text-white">
                  {zone.number}
                </span>
                {zone.bays && (
                  <span className="rounded bg-white/15 px-2 py-0.5 font-heading text-[10px] font-semibold uppercase tracking-[0.1em]">
                    {zone.bays} Bays
                  </span>
                )}
              </div>
              <h2 className="mt-2 font-heading text-lg font-bold leading-snug">
                {zone.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close zone information"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-[#F58220]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            <p className="text-sm leading-relaxed text-gujappa-text">{zone.description}</p>

            {/* Relevant Services */}
            {zone.services?.length > 0 && (
              <div>
                <h3 className="font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-[#092D63]">
                  Relevant Services &amp; Highlights
                </h3>
                <ul className="mt-3 space-y-2">
                  {zone.services.map((service) => (
                    <li key={service} className="flex items-start gap-2.5 text-sm text-gujappa-text">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F58220]" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Media Gallery */}
            <div className="border-t border-gujappa-border pt-5">
              <WorkshopMediaGallery zone={zone} />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="space-y-2.5 border-t border-gujappa-border bg-gujappa-silver/70 p-4">
            <a
              href={buildWhatsAppUrl({
                branch: zone.branch || 'GUJAPPA MOTORS',
                service: zone.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#F58220] px-4 py-3 font-heading text-xs font-semibold uppercase tracking-[0.11em] text-white shadow-cta transition-colors hover:bg-[#DA6800]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Enquire About This Section</span>
            </a>
            <button
              type="button"
              onClick={onResetOverview}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-gujappa-border bg-white px-4 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-[#092D63] transition-colors hover:border-[#F58220] hover:text-[#F58220]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Back to Overview</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
