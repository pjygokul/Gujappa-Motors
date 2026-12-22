import React from 'react';
import { Building2, Users, CarFront, Maximize2 } from 'lucide-react';
import { INFRASTRUCTURE_STATS } from '../data/history';
import { AnimatedCounter } from './AnimatedCounter';

const STAT_ICONS = {
  employees: Users,
  customers: Building2,
  'monthly-vehicles': CarFront,
  'facility-area': Maximize2,
};

export function InfrastructureScale() {
  return (
    <section className="bg-automotive-grid relative overflow-hidden bg-gujappa-charcoal py-20 text-white lg:py-28">
      {/* Subtle architectural accents */}
      <div
        className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-gujappa-navy/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-gujappa-orange/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-gujappa relative z-10">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>Infrastructure &amp; Scale</span>
            </span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold leading-[1.12] text-white sm:text-4xl lg:text-[2.75rem]">
              BUILT ON EXPERIENCE.
              <br />
              POWERED BY PEOPLE.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-300 lg:col-span-5 lg:text-base">
            From a 2,500 sq. ft. car wash with five employees in 2006 to an integrated
            automotive hub spanning approximately one acre in Pudukkottai.
          </p>
        </div>

        {/* 4 Key Scale Counters */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {INFRASTRUCTURE_STATS.map((stat) => {
            const Icon = STAT_ICONS[stat.id] || Building2;
            return (
              <div
                key={stat.id}
                className="group rounded-lg border border-white/12 bg-white/[0.04] p-7 backdrop-blur-sm transition-all duration-300 hover:border-gujappa-orange/60 hover:bg-white/[0.07]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-md bg-gujappa-orange/15 text-gujappa-orange">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    {stat.scope}
                  </span>
                </div>
                <div className="mt-6 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-[2.4rem]">
                  {stat.prefix || ''}
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                </div>
                <p className="mt-2 text-sm leading-snug text-slate-300">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Facility Visual Trio */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              src: '/images/about-workshop.jpg',
              caption: 'Multi-Brand Service Facility',
              alt: 'Modern automotive service lift bay',
            },
            {
              src: '/images/alignment-card.jpg',
              caption: '3D Wheel Alignment Bay',
              alt: 'Precision 3D wheel alignment setup',
            },
            {
              src: '/images/gallery-tyres.jpg',
              caption: 'Showroom & Tyre Zone',
              alt: 'Modern automotive tyre showroom',
            },
          ].map((item) => (
            <figure
              key={item.caption}
              className="group relative overflow-hidden rounded-lg border border-white/10 bg-black/30"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover opacity-90 transition-transform duration-700 ease-editorial group-hover:scale-105 group-hover:opacity-100"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 py-3 font-heading text-xs font-semibold uppercase tracking-[0.1em] text-white">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-6 text-[11px] text-slate-400">
          * Confirm exact figures and definitions (120+ employees/technicians, 100,000+
          customers, 1,500+ monthly vehicles, ~1-acre facility) with management before
          publication. Representative facility photos are shown until actual site photos
          are supplied.
        </p>
      </div>
    </section>
  );
}
