import React from 'react';
import { SEO } from '../components/SEO';
import { Gallery } from '../components/Gallery';
import { WhatsAppButton } from '../components/WhatsAppButton';

export function GalleryPage() {
  return (
    <>
      <SEO
        title="Automotive Gallery — GUJAPPA"
        description="Explore visual highlights across GUJAPPA Motors, Accessories, Wheel Alignment and Nano Ceramic detailing in Pudukkottai, Tamil Nadu."
        path="/gallery"
      />

      <section className="bg-automotive-grid bg-gujappa-navy py-20 text-white lg:py-24">
        <div className="container-gujappa">
          <div className="max-w-3xl">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>Visual Showcase</span>
            </span>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.1] sm:text-5xl">
              Automotive Gallery
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              Filter by division and click any photograph to inspect in full screen.
              Representative studio visuals are displayed until official Pudukkottai
              branch photography is uploaded.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-gujappa">
          <Gallery showFilters={true} columnsClass="sm:grid-cols-2 lg:grid-cols-3" />
        </div>
      </section>

      <section className="border-t border-gujappa-border bg-gujappa-silver py-16">
        <div className="container-gujappa flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-heading text-2xl font-bold text-gujappa-navy sm:text-3xl">
              Looking for a specific automotive service?
            </h2>
            <p className="mt-2 text-sm text-gujappa-muted sm:text-base">
              Share a quick message on WhatsApp and our team will assist you directly.
            </p>
          </div>
          <WhatsAppButton label="Enquire on WhatsApp" size="lg" showArrow />
        </div>
      </section>
    </>
  );
}
