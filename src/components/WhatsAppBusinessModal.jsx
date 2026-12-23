import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, MessageCircle, ArrowUpRight, Phone, Clock } from 'lucide-react';
import { BUSINESS_VERTICALS } from '../data/businesses';
import { getBranchContact, buildWhatsAppUrl, CONTACT_CONFIG } from '../data/contact';

/**
 * Clean full-screen business picker modal triggered by the header
 * "WhatsApp Enquiry" CTA so customers route straight to the right division.
 */
export function WhatsAppBusinessModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-picker-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#061D3D]/70 backdrop-blur-sm"
          />

          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-gujappa-border bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="bg-automotive-grid flex items-start justify-between gap-4 bg-gujappa-navy px-6 py-5 text-white">
              <div>
                <div className="inline-flex items-center gap-2 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-gujappa-orange">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp Enquiry</span>
                </div>
                <h2
                  id="wa-picker-title"
                  className="mt-1.5 font-heading text-xl font-bold leading-snug sm:text-2xl"
                >
                  Which business would you like to enquire?
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Choose a GUJAPPA division below to open WhatsApp directly with their team.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close WhatsApp selector"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-gujappa-orange"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 4 Business Options */}
            <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
              {BUSINESS_VERTICALS.map((business) => {
                const contact = getBranchContact(business.name);
                const primaryPhone = contact?.phones?.[0]?.display;
                const isClosedSunday = contact?.hoursSunday === 'Closed';
                return (
                  <a
                    key={business.id}
                    href={buildWhatsAppUrl({ branch: business.name })}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="group flex flex-col justify-between rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-gujappa-orange hover:bg-white hover:shadow-card"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-gujappa-navy px-2 py-0.5 font-heading text-[10px] font-bold tracking-[0.12em] text-white transition-colors group-hover:bg-gujappa-orange">
                          {business.number}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-gujappa-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gujappa-orange" />
                      </div>
                      <h3 className="mt-3 font-heading text-sm font-bold leading-snug text-gujappa-navy group-hover:text-gujappa-orange">
                        {business.name}
                      </h3>
                      <p className="mt-1 text-xs leading-snug text-gujappa-muted">
                        {business.subtitle}
                      </p>
                    </div>

                    <div className="mt-3.5 space-y-1 border-t border-gujappa-border/80 pt-2.5 text-[11px]">
                      {primaryPhone && (
                        <div className="flex items-center gap-1.5 font-semibold text-gujappa-navy">
                          <Phone className="h-3 w-3 shrink-0 text-gujappa-orange" />
                          <span>{primaryPhone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 text-gujappa-muted">
                        <Clock className="h-3 w-3 shrink-0 text-gujappa-navy/60" />
                        <span>
                          Sun:{' '}
                          <span
                            className={
                              isClosedSunday ? 'font-semibold text-gujappa-orange' : ''
                            }
                          >
                            {contact?.hoursSunday}
                          </span>
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Footer hours note */}
            <div className="border-t border-gujappa-border bg-gujappa-silver/60 px-6 py-3 text-center text-[11px] leading-relaxed text-gujappa-muted">
              <span>{CONTACT_CONFIG.hoursMonSat}</span>
              <span className="mx-1.5">&middot;</span>
              <span className="whitespace-nowrap">{CONTACT_CONFIG.hoursSunday}</span>
              <span className="mx-1.5">&middot;</span>
              <span className="whitespace-nowrap font-semibold text-gujappa-orange">
                Motors Closed on Sunday
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
