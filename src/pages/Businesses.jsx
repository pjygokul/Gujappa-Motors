import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
  Paintbrush,
  MessageCircle,
  CarFront,
  Wrench,
  CalendarCheck,
  Sparkles,
  Crosshair,
  PackageCheck,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { Logo } from '../components/Logo';
import { CarBrandCard } from '../components/CarBrandCard';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BUSINESS_VERTICALS } from '../data/businesses';
import {
  MOTORS_CATEGORIES,
  MOTORS_TIN_WORK_HIGHLIGHTS,
  SUPPORTED_CAR_BRANDS,
  INSURANCE_ASSISTANCE_ITEMS,
  ACCESSORIES_CATEGORIES,
  ACCESSORY_BRAND_GROUPS,
  ALIGNMENT_SERVICES,
  TYRE_BRANDS,
  NANO_CERAMIC_SOLUTIONS,
} from '../data/services';
import { buildWhatsAppUrl } from '../data/contact';

export function Businesses() {
  const [selectedTab, setSelectedTab] = useState('all');

  const motors = BUSINESS_VERTICALS.find((b) => b.id === 'motors');
  const accessories = BUSINESS_VERTICALS.find((b) => b.id === 'accessories');
  const alignment = BUSINESS_VERTICALS.find((b) => b.id === 'alignment');
  const ceramic = BUSINESS_VERTICALS.find((b) => b.id === 'nano-ceramic');

  const showSection = (id) => selectedTab === 'all' || selectedTab === id;

  return (
    <>
      <SEO
        title="Our Businesses — Complete Overview of All 4 GUJAPPA Verticals"
        description="Detailed overview of all four GUJAPPA verticals in Pudukkottai: Accessories (A–G), Motors (servicing, repairs, tin work & painting, 14 brands, insurance), Wheel Alignment & Tyres, and Nano Ceramic, PPF & Graphene."
        path="/businesses"
      />

      {/* Hero Banner */}
      <section className="bg-automotive-grid bg-gujappa-navy py-16 text-white lg:py-24">
        <div className="container-gujappa">
          <div className="max-w-3xl">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>Our Business Verticals</span>
            </span>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.1] sm:text-5xl">
              Four Specialised Divisions. Full Details Under One Roof.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore complete service breakdowns across GUJAPPA MOTORS, GUJAPPA
              ACCESSORIES, GUJAPPA ALIGNMENT and GUJAPPA NANO CERAMIC — filter by
              division or scroll through all four below.
            </p>
          </div>
        </div>
      </section>

      {/* Sticky Quick-Filter Division Bar */}
      <div className="sticky top-[76px] z-30 border-b border-gujappa-border bg-white/95 shadow-sm backdrop-blur-md">
        <div className="container-gujappa flex flex-wrap items-center gap-2 py-3.5 sm:gap-3">
          {[
            { id: 'all', label: 'All 4 Verticals' },
            { id: 'accessories', label: '01 · Accessories' },
            { id: 'motors', label: '02 · Motors' },
            { id: 'alignment', label: '03 · Wheel Alignment' },
            { id: 'nano-ceramic', label: '04 · Nano Ceramic' },
          ].map((tab) => {
            const active = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTab(tab.id)}
                className={`rounded-md px-3.5 py-2 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] transition-all ${
                  active
                    ? 'bg-gujappa-orange text-white shadow-sm'
                    : 'border border-gujappa-border bg-gujappa-silver/60 text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col">
      {/* ============================================================
          02 — GUJAPPA MOTORS (DETAILED)
      ============================================================ */}
      {showSection('motors') && (
        <section id="motors" className="order-2 border-b border-gujappa-border bg-gujappa-silver/60 py-16 lg:py-24">
          <div className="container-gujappa">
            {/* Header Split */}
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6 lg:order-2">
                <div className="relative overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                  <img
                    src={motors.cardImage}
                    alt={motors.imageAlt}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded bg-gujappa-navy px-3 py-1 font-heading text-xs font-bold tracking-[0.14em] text-white">
                    02
                  </span>
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded bg-gujappa-orange px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-white shadow">
                    <Award className="h-3.5 w-3.5" />
                    {motors.experience}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 lg:order-1">
                <div className="mb-4">
                  <Logo variant="motors" />
                </div>
                <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
                  {motors.accentLabel}
                </span>
                <h2 className="mt-2 font-heading text-3xl font-extrabold text-gujappa-navy sm:text-4xl">
                  {motors.name}
                </h2>
                <p className="mt-2 font-heading text-xs font-bold uppercase tracking-[0.14em] text-gujappa-navy/75">
                  {motors.tagline} · {motors.supportingTagline}
                </p>
                <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                  {motors.heroDescription}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link to={motors.route} className="btn-navy">
                    <span>Open Full Motors Page</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <WhatsAppButton branch={motors.name} label="Enquire on WhatsApp" variant="outline" />
                </div>
              </div>
            </div>

            {/* Categories A, B, C */}
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {MOTORS_CATEGORIES.map((cat) => {
                const Icon =
                  cat.id === 'paid-service'
                    ? CalendarCheck
                    : cat.id === 'running-repairs'
                    ? Wrench
                    : CarFront;
                return (
                  <div
                    key={cat.id}
                    className="flex flex-col rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-gujappa-navy text-gujappa-orange">
                          <Icon className="h-5 w-5" />
                        </span>
                        <h3 className="font-heading text-lg font-bold uppercase text-gujappa-navy">
                          {cat.title}
                        </h3>
                      </div>
                      <span className="rounded bg-gujappa-orange px-2 py-0.5 font-heading text-xs font-bold text-white">
                        {cat.code}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-gujappa-muted">{cat.subtitle}</p>
                    <ul className="mt-4 flex-1 space-y-2 border-t border-gujappa-border pt-4">
                      {cat.items.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-gujappa-text">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gujappa-orange" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* D. Tin Work & Painting + Insurance Claim Assistance */}
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <div className="rounded-lg border border-gujappa-border bg-white p-6 shadow-sm lg:col-span-7">
                <div className="flex items-center gap-2.5">
                  <span className="rounded bg-gujappa-orange px-2 py-0.5 font-heading text-xs font-bold text-white">
                    D
                  </span>
                  <Paintbrush className="h-4 w-4 text-gujappa-orange" />
                  <h3 className="font-heading text-lg font-bold text-gujappa-navy">
                    Tin Work &amp; Painting
                  </h3>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {MOTORS_TIN_WORK_HIGHLIGHTS.map((item) => (
                    <div key={item.title} className="rounded-md bg-gujappa-silver/70 p-4">
                      <h4 className="font-heading text-sm font-bold text-gujappa-navy">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-gujappa-muted">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-gujappa-navy p-6 text-white lg:col-span-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-gujappa-orange" />
                  <h3 className="font-heading text-lg font-bold">
                    Insurance Claim Assistance
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Accident repairs made easier through insurance company tie-ups (pending
                  management confirmation — no insurer names listed).
                </p>
                <ul className="mt-4 space-y-2">
                  {INSURANCE_ASSISTANCE_ITEMS.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-white/95">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-gujappa-orange" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Supported Brands */}
            <div className="mt-8 rounded-lg border border-gujappa-border bg-gujappa-silver/40 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-gujappa-navy">
                  Brands We Serve · One Workshop. Multiple Brands.
                </h3>
                <span className="text-xs font-medium text-gujappa-muted">
                  17+ Automobile Brands &amp; Others
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                {SUPPORTED_CAR_BRANDS.map((brand) => (
                  <CarBrandCard key={brand.id} brand={brand} compact />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          01 — GUJAPPA ACCESSORIES (DETAILED)
      ============================================================ */}
      {showSection('accessories') && (
        <section id="accessories" className="order-1 border-b border-gujappa-border bg-white py-16 lg:py-24">
          <div className="container-gujappa">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                  <img
                    src={accessories.cardImage}
                    alt={accessories.imageAlt}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded bg-gujappa-navy px-3 py-1 font-heading text-xs font-bold tracking-[0.14em] text-white">
                    01
                  </span>
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded bg-gujappa-orange px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-white shadow">
                    <Award className="h-3.5 w-3.5" />
                    {accessories.experience}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 lg:order-2">
                <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
                  {accessories.accentLabel}
                </span>
                <h2 className="mt-2 font-heading text-3xl font-extrabold text-gujappa-navy sm:text-4xl">
                  {accessories.name}
                </h2>
                <p className="mt-2 font-heading text-xs font-bold uppercase tracking-[0.14em] text-gujappa-navy/75">
                  {accessories.tagline}
                </p>
                <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                  {accessories.heroDescription}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link to={accessories.route} className="btn-navy">
                    <span>Open Full Accessories Page</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <WhatsAppButton
                    branch={accessories.name}
                    label="Enquire About Accessories"
                    variant="outline"
                  />
                </div>
              </div>
            </div>

            {/* Categories 01 – 08 */}
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ACCESSORIES_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col rounded-lg border border-gujappa-border bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PackageCheck className="h-4 w-4 text-gujappa-orange" />
                      <h3 className="font-heading text-sm font-bold uppercase text-gujappa-navy">
                        {cat.title}
                      </h3>
                    </div>
                    <span className="rounded bg-gujappa-orange-soft px-2 py-0.5 font-heading text-[11px] font-bold text-gujappa-orange">
                      {cat.code}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-gujappa-muted">{cat.description}</p>
                  <ul className="mt-3 flex-1 space-y-1.5 border-t border-gujappa-border pt-3">
                    {cat.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs font-medium text-gujappa-text">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gujappa-orange" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={buildWhatsAppUrl({ branch: accessories.name, service: cat.title })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.11em] text-gujappa-orange hover:text-gujappa-navy"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Enquire</span>
                  </a>
                </div>
              ))}
            </div>
            {/* Featured Accessory Brands */}
            <div className="mt-8 rounded-lg bg-gujappa-navy p-6 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-gujappa-orange">
                  Our Brands
                </h3>
                <Link
                  to={accessories.route}
                  className="font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-300 transition-colors hover:text-white"
                >
                  Check Availability →
                </Link>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {ACCESSORY_BRAND_GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className={`rounded-md border border-white/15 bg-white/5 p-4 ${
                      group.id === 'audio-entertainment' ? 'md:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    <p className="font-heading text-[11px] font-bold uppercase tracking-[0.08em] text-white">
                      {group.title}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {group.brands.map((brand) => (
                        <span
                          key={`${group.id}-${brand}`}
                          className="rounded bg-white px-2.5 py-1 font-heading text-[11px] font-bold text-gujappa-navy"
                        >
                          {brand}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] italic text-slate-300">
                Brand availability and product selection may vary.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          03 — GUJAPPA WHEEL ALIGNMENT (DETAILED)
      ============================================================ */}
      {showSection('alignment') && (
        <section id="alignment" className="order-3 border-b border-gujappa-border bg-white py-16 lg:py-24">
          <div className="container-gujappa">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative col-span-2 overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                    <img
                      src={alignment.cardImage}
                      alt={alignment.imageAlt}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <span className="absolute left-4 top-4 rounded bg-gujappa-navy px-3 py-1 font-heading text-xs font-bold tracking-[0.14em] text-white">
                      03
                    </span>
                  </div>
                  <div className="col-span-2 overflow-hidden rounded-lg border border-gujappa-border shadow-sm">
                    <img
                      src="/images/gallery-tyres.jpg"
                      alt="Tyre showroom and wheel alignment bay"
                      className="aspect-[21/9] w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
                  {alignment.accentLabel}
                </span>
                <h2 className="mt-2 font-heading text-3xl font-extrabold text-gujappa-navy sm:text-4xl">
                  {alignment.name}
                </h2>
                <p className="mt-2 font-heading text-xs font-bold uppercase tracking-[0.14em] text-gujappa-navy/75">
                  {alignment.tagline}
                </p>
                <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                  {alignment.heroDescription}
                </p>

                {/* Main 4 Services */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {ALIGNMENT_SERVICES.map((service) => (
                    <div
                      key={service.id}
                      className="rounded-md border border-gujappa-border bg-gujappa-silver/60 p-4"
                    >
                      <div className="flex items-center gap-2">
                        <Crosshair className="h-4 w-4 text-gujappa-orange" />
                        <h3 className="font-heading text-sm font-bold text-gujappa-navy">
                          {service.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-gujappa-muted">
                        {service.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tyre Brands */}
                <div className="mt-6 rounded-lg bg-gujappa-navy p-5 text-white">
                  <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-gujappa-orange">
                    Tyre Brands Highlighted
                  </span>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {TYRE_BRANDS.map((brand) => (
                      <div
                        key={brand.id}
                        className="rounded border border-white/15 bg-white/10 px-3 py-2.5 text-center font-heading text-xs font-bold uppercase tracking-[0.06em]"
                      >
                        {brand.name}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] text-slate-300">
                    * Dealership availability and sizes subject to management confirmation.
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link to={alignment.route} className="btn-navy">
                    <span>Open Full Alignment Page</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <WhatsAppButton
                    branch={alignment.name}
                    label="Enquire on WhatsApp"
                    variant="outline"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          04 — GUJAPPA NANO CERAMIC (DETAILED)
      ============================================================ */}
      {showSection('nano-ceramic') && (
        <section id="nano-ceramic" className="order-4 bg-gujappa-silver/60 py-16 lg:py-24">
          <div className="container-gujappa">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6 lg:order-2">
                <div className="relative overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                  <img
                    src={ceramic.cardImage}
                    alt={ceramic.imageAlt}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded bg-gujappa-navy px-3 py-1 font-heading text-xs font-bold tracking-[0.14em] text-white">
                    04
                  </span>
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded bg-gujappa-orange px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-white shadow">
                    <Award className="h-3.5 w-3.5" />
                    {ceramic.experience}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 lg:order-1">
                <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
                  {ceramic.accentLabel}
                </span>
                <h2 className="mt-2 font-heading text-3xl font-extrabold text-gujappa-navy sm:text-4xl">
                  {ceramic.name}
                </h2>
                <p className="mt-2 font-heading text-xs font-bold uppercase tracking-[0.14em] text-gujappa-navy/75">
                  {ceramic.tagline}
                </p>
                <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                  {ceramic.heroDescription}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link to={ceramic.route} className="btn-navy">
                    <span>Open Full Nano Ceramic Page</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <WhatsAppButton
                    branch={ceramic.name}
                    label="Enquire About Coating"
                    variant="outline"
                  />
                </div>
              </div>
            </div>

            {/* A, B, C Protection Solutions */}
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {NANO_CERAMIC_SOLUTIONS.map((sol) => (
                <div
                  key={sol.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-gujappa-border bg-white shadow-sm"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={sol.image}
                      alt={sol.imageAlt}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded bg-gujappa-orange px-2.5 py-0.5 font-heading text-xs font-bold text-white">
                      {sol.code}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-gujappa-orange" />
                      <h3 className="font-heading text-lg font-bold text-gujappa-navy">
                        {sol.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-gujappa-muted">
                      {sol.description}
                    </p>
                    <ul className="mt-4 flex-1 space-y-1.5 border-t border-gujappa-border pt-4">
                      {sol.benefits.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-gujappa-text">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gujappa-orange" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={buildWhatsAppUrl({ branch: ceramic.name, service: sol.title })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-gujappa-navy px-4 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-white transition-colors hover:bg-gujappa-orange"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Enquire: {sol.title}</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      </div>

      {/* Bottom CTA */}
      <section className="bg-automotive-grid bg-gujappa-navy py-16 text-white">
        <div className="container-gujappa flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-heading text-2xl font-bold sm:text-3xl">
              Not sure which GUJAPPA vertical you need?
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Tell us about your car on WhatsApp and our team will connect you with the right division.
            </p>
          </div>
          <WhatsAppButton label="Contact GUJAPPA on WhatsApp" size="lg" showArrow />
        </div>
      </section>
    </>
  );
}
