import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  CalendarCheck,
  Wrench,
  CarFront,
  Paintbrush,
  ShieldCheck,
  Award,
  MessageCircle,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { SectionHeading } from '../components/SectionHeading';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { Gallery } from '../components/Gallery';
import { PartnerLogoSlot } from '../components/PartnerLogoSlot';
import { DoorstepPickup } from '../components/DoorstepPickup';
import { CarBrandCard } from '../components/CarBrandCard';
import { EmbeddedVirtualExperience } from '../components/virtual-workshop/EmbeddedVirtualExperience';
import { Logo } from '../components/Logo';
import { getBusinessById, BUSINESS_VERTICALS } from '../data/businesses';
import {
  MOTORS_CATEGORIES,
  MOTORS_TIN_WORK_HIGHLIGHTS,
  SUPPORTED_CAR_BRANDS,
} from '../data/services';
import { INSURANCE_PARTNER_SLOTS, INSURANCE_SERVICES_LIST } from '../data/history';
import { buildWhatsAppUrl } from '../data/contact';

const CATEGORY_ICONS = {
  CalendarCheck,
  Wrench,
  CarFront,
};

export function Motors() {
  const business = getBusinessById('motors');
  const otherVerticals = BUSINESS_VERTICALS.filter((item) => item.id !== 'motors');

  return (
    <>
      <SEO
        title="GUJAPPA MOTORS — Multi-Brand Car Servicing & Accident Repairs"
        description="10+ years of automotive service experience in Pudukkottai. Paid service, running repairs, accident repairs, tin work & painting, insurance claim assistance and 14-brand support."
        path="/motors"
        image={business.heroImage}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gujappa-navy-deep py-20 lg:py-28">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={business.heroImage}
            alt={business.imageAlt}
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061D3D]/95 via-[#092B59]/85 to-[#061D3D]/45" />
        </div>

        <div className="container-gujappa relative z-10">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-slate-300">
            <Link to="/" className="transition-colors hover:text-gujappa-orange">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <Link to="/businesses" className="transition-colors hover:text-gujappa-orange">
              Our Businesses
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-medium text-gujappa-orange">Motors</span>
          </nav>

          <div className="max-w-3xl">
            <motion.div
              initial={{ y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex flex-wrap items-center gap-4"
            >
              <Logo variant="motors" />
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded bg-gujappa-orange px-2.5 py-1 font-heading text-[11px] font-bold tracking-[0.14em] text-white">
                  {business.number}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gujappa-orange/50 bg-gujappa-orange/15 px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-gujappa-orange">
                  <Award className="h-3 w-3" />
                  {business.experienceLong}
                </span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="font-heading text-4xl font-extrabold leading-[1.06] text-white sm:text-5xl lg:text-[3.45rem]"
            >
              {business.heroHeading}
            </motion.h1>

            <motion.p
              initial={{ y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-4 font-heading text-sm font-semibold uppercase tracking-[0.18em] text-gujappa-orange sm:text-base"
            >
              {business.supportingTagline}
            </motion.p>

            <motion.p
              initial={{ y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              {business.heroDescription}
            </motion.p>

            <motion.div
              initial={{ y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <WhatsAppButton
                branch={business.name}
                label="Enquire on WhatsApp"
                size="lg"
              />
              <Link to="/virtual-workshop" className="btn-outline-light">
                <span>Explore 3D Workshop</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#service-categories" className="btn-outline-light">
                <span>View Service Categories</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* A, B, C — Service Categories */}
      <section id="service-categories" className="bg-light-grid border-b border-gujappa-border bg-gujappa-silver py-20 lg:py-24">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Service Categories"
            title="Paid Service, Running Repairs & Accident Restoration"
            description="Structured service scope covering routine maintenance, mechanical troubleshooting and collision recovery."
          />

          <div className="mt-12 grid gap-7 lg:grid-cols-3">
            {MOTORS_CATEGORIES.map((category, idx) => {
              const Icon = CATEGORY_ICONS[category.iconName] || Wrench;
              return (
                <motion.article
                  key={category.id}
                  initial={{ y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.52, delay: idx * 0.08 }}
                  className="flex h-full flex-col overflow-hidden rounded-lg border border-gujappa-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gujappa-orange/45 hover:shadow-card-hover"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-gujappa-navy">
                    <img
                      src={category.image}
                      alt={category.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-4 top-4 rounded bg-gujappa-orange px-2.5 py-1 font-heading text-xs font-bold text-white shadow">
                      {category.code}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-7">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gujappa-navy-soft text-gujappa-navy">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-heading text-xl font-bold uppercase tracking-[0.02em] text-gujappa-navy">
                        {category.title}
                      </h3>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-gujappa-muted">
                      {category.subtitle}
                    </p>

                    <ul className="mt-5 flex-1 space-y-2.5 border-t border-gujappa-border pt-5">
                      {category.items.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-gujappa-text">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gujappa-orange" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 pt-2">
                      <a
                        href={buildWhatsAppUrl({ branch: business.name, service: category.title })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-gujappa-navy px-4 py-3 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-white transition-colors hover:bg-gujappa-orange"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Enquire: {category.title}</span>
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* D — Dedicated Visual Spotlight: TIN WORK & PAINTING */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-gujappa">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ x: -22 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.055 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                  <img
                    src="/images/gallery-detailing.jpg"
                    alt="Surface preparation and automotive paint finishing"
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-lg border border-gujappa-border shadow-sm">
                  <img
                    src="/images/gallery-engine.jpg"
                    alt="Bodyshop and precision workshop tools"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-lg border border-gujappa-border shadow-sm">
                  <img
                    src="/images/about-workshop.jpg"
                    alt="Vehicle positioned on workshop bay lift"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: 22 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.055 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="mb-3.5 inline-flex items-center gap-2.5">
                <span className="rounded bg-gujappa-orange px-2 py-0.5 font-heading text-[11px] font-bold text-white">
                  D
                </span>
                <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
                  Dedicated Bodyshop Spotlight
                </span>
              </div>
              <h2 className="font-heading text-3xl font-bold leading-[1.15] text-gujappa-navy sm:text-4xl">
                Tin Work &amp; Painting
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                Restoring damaged panels requires careful metal shaping, structured
                surface preparation and controlled painting. Our bodyshop covers the
                full sequence from denting and bodywork to final refinishing.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {MOTORS_TIN_WORK_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg border border-gujappa-border bg-gujappa-silver/60 p-5"
                  >
                    <Paintbrush className="h-5 w-5 text-gujappa-orange" />
                    <h3 className="mt-3 font-heading text-sm font-bold text-gujappa-navy">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-gujappa-muted">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <WhatsAppButton
                  branch={business.name}
                  service="Tin Work & Painting"
                  label="Enquire About Tin Work & Painting"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* MULTI-BRAND VEHICLE SUPPORT */}
      <section className="overflow-hidden border-y border-gujappa-border bg-gujappa-silver py-20 lg:py-24">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Multi-Brand Vehicle Support"
            title="ONE WORKSHOP. MULTIPLE BRANDS."
            description="Comprehensive automotive service solutions for vehicles across multiple brands."
            align="center"
          />
        </div>

        {/* Smooth Horizontal Scrolling Brand Strip */}
        <div className="mt-12 border-y border-gujappa-border bg-white py-5">
          <div className="animate-brand-marquee flex items-center gap-10 pr-10">
            {[...SUPPORTED_CAR_BRANDS, ...SUPPORTED_CAR_BRANDS].map((brand, i) => (
              <span
                key={`${brand.id}-${i}`}
                className="flex shrink-0 items-center gap-10 font-heading text-sm font-bold uppercase tracking-[0.14em] text-gujappa-navy/85"
              >
                <span>{brand.name}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-gujappa-orange" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>

        {/* Structured 14-Brand Grid (exact order supplied) */}
        <div className="container-gujappa mt-10">
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
            {SUPPORTED_CAR_BRANDS.map((brand) => (
              <CarBrandCard key={brand.id} brand={brand} />
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-gujappa-muted">
            These 14 automobile brands are served by GUJAPPA MOTORS. Official logo PNG/SVG
            files render automatically when placed in <code>public/logos/brands/</code>. All
            trademarks belong to their respective manufacturers.
          </p>
        </div>
      </section>

      {/* INSURANCE PARTNERSHIPS */}
      <section className="bg-automotive-grid bg-gujappa-navy py-20 text-white lg:py-24">
        <div className="container-gujappa">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="section-eyebrow">
                <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
                <span>Insurance Partnerships</span>
              </span>
              <h2 className="mt-4 font-heading text-3xl font-bold leading-tight text-white sm:text-4xl">
                INSURANCE CLAIM ASSISTANCE AT GUJAPPA MOTORS.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                GUJAPPA MOTORS provides insurance claim assistance through active insurance
                company partnerships, supporting drivers across damage assessment, claim
                coordination, tinkering and painting.
              </p>

              <div className="mt-8">
                <WhatsAppButton
                  branch={business.name}
                  service="Insurance Claim Assistance & Accident Repair"
                  label="Start Claim Assistance Enquiry"
                  size="lg"
                />
              </div>
              <p className="mt-5 text-[11px] text-slate-400">
                * Only currently active insurance partnerships are displayed once confirmed
                and supplied by management.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {INSURANCE_SERVICES_LIST.map((item, idx) => (
                <motion.div
                  key={item}
                  initial={{ y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className={`flex items-start gap-3.5 rounded-lg border border-white/15 bg-white/5 p-5 backdrop-blur-sm ${
                    idx === INSURANCE_SERVICES_LIST.length - 1 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gujappa-orange" />
                  <span className="font-heading text-sm font-semibold text-white">{item}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Insurance Partner Logo Drop-In Grid */}
          <div className="mt-12 border-t border-white/15 pt-10">
            <p className="mb-5 font-heading text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
              Insurance Partner Logos (Drop PNG/SVG into public/partners/insurance/)
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {INSURANCE_PARTNER_SLOTS.map((slot) => (
                <PartnerLogoSlot key={slot.id} src={slot.src} label={slot.label} theme="dark" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Doorstep Pickup & Drop */}
      <DoorstepPickup branch={business.name} />

      {/* Dedicated 3D Virtual Experience */}
      <EmbeddedVirtualExperience
        facility="motors"
        title="Tour GUJAPPA MOTORS Workshop in 3D"
        description="Step inside our 20-zone multi-brand facility featuring the 15-bay Car Service Bay, 10-bay Tinkering Area, Paint Booth, Spare Inventory, Delivery Area and Bridge Company Entry Point."
        previewImage="/images/motors-hero.jpg"
        highlights={['15 Service Bays', '10 Tinkering Bays', 'Paint Booth', 'First-Person Walkthrough']}
      />

      {/* Gallery */}
      <section className="bg-white py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Gallery"
              title="Inside GUJAPPA Motors"
              description="Representative workshop imagery until official branch photographs are supplied."
            />
            <Link to="/gallery" className="btn-outline-navy shrink-0">
              <span>Full Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10">
            <Gallery initialCategory="workshop" showFilters={false} limit={3} />
          </div>
        </div>
      </section>

      {/* Other Verticals */}
      <section className="border-t border-gujappa-border bg-gujappa-silver py-16">
        <div className="container-gujappa">
          <SectionHeading eyebrow="GUJAPPA Ecosystem" title="Explore Other Verticals" />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {otherVerticals.map((item) => (
              <Link
                key={item.id}
                to={item.route}
                className="group flex flex-col justify-between rounded-lg border border-gujappa-border bg-white p-6 transition-all hover:-translate-y-1 hover:border-gujappa-orange/50 hover:shadow-card"
              >
                <div>
                  <span className="font-heading text-[11px] font-bold text-gujappa-orange">
                    {item.number}
                  </span>
                  <h3 className="mt-1 font-heading text-base font-bold text-gujappa-navy group-hover:text-gujappa-orange">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-gujappa-muted">{item.subtitle}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-gujappa-navy group-hover:text-gujappa-orange">
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Motors CTA */}
      <section className="bg-gujappa-charcoal py-16 text-white lg:py-20">
        <div className="container-gujappa flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
              {business.name}
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">
              {business.ctaHeading}
            </h2>
          </div>
          <WhatsAppButton
            branch={business.name}
            label="Enquire on WhatsApp"
            size="lg"
            showArrow
          />
        </div>
      </section>
    </>
  );
}
