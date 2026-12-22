import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, X, Expand, FileCheck2 } from 'lucide-react';
import { RECOGNITIONS } from '../data/history';
import { SectionHeading } from './SectionHeading';

function CertificateCard({ item, onOpen }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-lg border border-gujappa-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gujappa-orange/50 hover:shadow-card-hover">
      <button
        type="button"
        onClick={() => onOpen({ ...item, imgFailed })}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-gujappa-charcoal text-left focus-visible:outline-gujappa-orange"
      >
        {!imgFailed ? (
          <>
            <img
              src={item.image}
              alt={item.alt}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-md bg-gujappa-navy/85 text-white opacity-0 transition-opacity group-hover:opacity-100">
              <Expand className="h-4 w-4" />
            </span>
          </>
        ) : (
          <div className="bg-automotive-grid flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gujappa-orange/50 bg-gujappa-orange/15 text-gujappa-orange">
              <Award className="h-7 w-7" />
            </div>
            <span className="mt-4 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-gujappa-orange">
              Certificate Scan Slot
            </span>
            <p className="mt-1.5 max-w-[220px] font-heading text-sm font-semibold leading-snug text-white">
              {item.title}
            </p>
            <code className="mt-3 rounded bg-white/10 px-2.5 py-1 text-[10px] text-slate-300">
              {item.filename}
            </code>
          </div>
        )}
        <span className="absolute left-3.5 top-3.5 rounded bg-white/95 px-2.5 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-gujappa-navy shadow-sm">
          {item.period}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-gujappa-orange">
          <FileCheck2 className="h-4 w-4 shrink-0" />
          <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em]">
            {item.category}
          </span>
        </div>
        <h3 className="mt-2.5 font-heading text-lg font-bold text-gujappa-navy">
          {item.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-gujappa-muted">
          {item.description}
        </p>
        <button
          type="button"
          onClick={() => onOpen({ ...item, imgFailed })}
          className="mt-5 inline-flex items-center gap-1.5 border-t border-gujappa-border pt-4 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-gujappa-navy transition-colors hover:text-gujappa-orange"
        >
          <Expand className="h-3.5 w-3.5 text-gujappa-orange" />
          <span>{imgFailed ? 'View Upload Instructions' : 'Preview Certificate'}</span>
        </button>
      </div>
    </div>
  );
}

export function CertificateGallery() {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  return (
    <section id="recognitions" className="border-b border-gujappa-border bg-gujappa-silver py-20 lg:py-28">
      <div className="container-gujappa">
        <SectionHeading
          eyebrow="Certifications & Recognitions"
          title="RECOGNITION THAT DRIVES US FORWARD."
          description="Historical awards and membership records documented for GUJAPPA. Original certificate scans display automatically once placed in public/certificates/."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {RECOGNITIONS.map((item) => (
            <CertificateCard key={item.id} item={item} onOpen={setSelected} />
          ))}
        </div>

        <p className="mt-6 text-[11px] text-gujappa-muted">
          * Historical awards such as Mobil Maharaja 2022 and past recognition certificates
          are shown strictly as milestones and do not imply active or ongoing certifications.
        </p>
      </div>

      {/* Preview Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-5 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close certificate preview"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-gujappa-orange"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl overflow-hidden rounded-xl border border-white/15 bg-gujappa-charcoal text-white shadow-2xl"
            >
              {!selected.imgFailed ? (
                <img
                  src={selected.image}
                  alt={selected.alt}
                  className="max-h-[70vh] w-full object-contain bg-black"
                />
              ) : (
                <div className="flex flex-col items-center justify-center px-8 py-14 text-center">
                  <Award className="h-12 w-12 text-gujappa-orange" />
                  <h3 className="mt-4 font-heading text-xl font-bold">{selected.title}</h3>
                  <p className="mt-2 max-w-md text-sm text-slate-300">
                    Place the actual scanned certificate photo at the path below and refresh
                    to display it inside this preview modal automatically:
                  </p>
                  <code className="mt-4 rounded bg-black/50 px-3.5 py-2 text-xs text-gujappa-orange">
                    {selected.filename}
                  </code>
                </div>
              )}
              <div className="border-t border-white/10 px-6 py-4">
                <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-gujappa-orange">
                  {selected.period} · {selected.category}
                </span>
                <p className="mt-1 font-heading text-base font-semibold">{selected.title}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
