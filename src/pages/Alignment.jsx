import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronRight,
  Crosshair,
  ScanLine,
  CircleDot,
  Compass,
  MessageCircle,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { SectionHeading } from '../components/SectionHeading';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BranchHoursNote } from '../components/BranchHoursNote';
import { Gallery } from '../components/Gallery';
import { EmbeddedVirtualExperience } from '../components/virtual-workshop/EmbeddedVirtualExperience';
import { getBusinessById, BUSINESS_VERTICALS } from '../data/businesses';
import { ALIGNMENT_SERVICES, TYRE_BRANDS } from '../data/services';
import { buildWhatsAppUrl } from '../data/contact';

const ALIGNMENT_ICONS = {
  Crosshair,
  ScanLine,
  CircleDot,
  Compass,
};

export function Alignment() {
  const business = getBusinessById('alignment');
  const otherVerticals = BUSINESS_VERTICALS.filter((item) => item.id !== 'alignment');

  return (
    <>
      <SEO
        title="GUJAPPA WHEEL ALIGNMENT — 3D Wheel Alignment & Tyres"
        description="Precision 3D wheel alignment, wheel alignment inspection, tyre sales and tyre-related services in Pudukkottai featuring Bridgestone, Goodyear and Continental."
        path="/alignment"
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
            <span className="font-medium text-gujappa-orange">Wheel Alignment</span>
          </nav>

          <div className="max-w-3xl">
            <motion.div
              initial={{ y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-center gap-3"
            >
              <span className="rounded bg-gujappa-orange px-2.5 py-1 font-heading text-[11px] font-bold tracking-[0.14em] text-white">
                {business.number}
              </span>
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-white">
                {business.name}
              </span>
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
              transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              {business.heroDescription}
            </motion.p>

            <motion.div
              initial={{ y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <WhatsAppButton
                branch={business.name}
                label="Enquire on WhatsApp"
                size="lg"
              />
              <Link
                to="/virtual-workshop?facility=alignment"
                className="btn-outline-light"
              >
                <span>Explore 3D Bay</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#alignment-services" className="btn-outline-light">
                <span>View Services &amp; Tyres</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
            <BranchHoursNote branchName={business.name} />
          </div>
        </div>
      </section>

      {/* Main Services */}
      <section id="alignment-services" className="bg-white py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                <img
                  src="/images/alignment-card.jpg"
                  alt="3D wheel alignment machine measuring a modern sedan"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow="Main Services"
                title="3D Alignment & Tyre Care Under One Roof"
                description="Helping Pudukkottai drivers maintain proper wheel geometry, tyre health and confident handling."
              />

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {ALIGNMENT_SERVICES.map((service) => {
                  const Icon = ALIGNMENT_ICONS[service.iconName] || Crosshair;
                  return (
                    <div
                      key={service.id}
                      className="flex flex-col rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-5 transition-all hover:border-gujappa-orange/50 hover:bg-white hover:shadow-card"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-gujappa-navy text-gujappa-orange">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 font-heading text-base font-bold text-gujappa-navy">
                        {service.title}
                      </h3>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-gujappa-muted">
                        {service.description}
                      </p>
                      <a
                        href={buildWhatsAppUrl({ branch: business.name, service: service.title })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-gujappa-orange hover:text-gujappa-navy"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Enquire</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TYRE BRANDS SHOWCASE */}
      <section className="bg-automotive-grid bg-gujappa-navy py-20 text-white lg:py-24">
        <div className="container-gujappa">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="section-eyebrow">
                <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
                <span>Tyre Brands</span>
              </span>
              <h2 className="mt-4 font-heading text-3xl font-bold leading-tight text-white sm:text-4xl">
                Trusted Passenger &amp; SUV Tyre Solutions
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Explore tyre options across globally recognised brands suited for town
                commuting, highway comfort and everyday durability.
              </p>

              <div className="mt-8 space-y-4">
                {TYRE_BRANDS.map((brand) => (
                  <div
                    key={brand.id}
                    className="flex items-center justify-between rounded-lg border border-white/15 bg-white/5 px-6 py-5 backdrop-blur-sm transition-colors hover:border-gujappa-orange/60"
                  >
                    <div>
                      <h3 className="font-heading text-xl font-bold uppercase tracking-[0.06em] text-white">
                        {brand.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300">{brand.descriptor}</p>
                    </div>
                    <a
                      href={buildWhatsAppUrl({
                        branch: business.name,
                        service: `${brand.name} Tyres`,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-gujappa-orange px-4 py-2 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-gujappa-orange-hover"
                    >
                      Check Stock
                    </a>
                  </div>
                ))}
              </div>

              <p className="mt-5 text-[11px] leading-relaxed text-slate-400">
                * Dealership availability, authorised status and specific tyre sizes are
                subject to confirmation by GUJAPPA management prior to order.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-lg border border-white/15 shadow-2xl">
                <img
                  src="/images/gallery-tyres.jpg"
                  alt="GUJAPPA Alignment tyre showroom and wheel alignment bay"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated 3D Virtual Experience */}
      <EmbeddedVirtualExperience
        facility="alignment"
        title="Explore Our Wheel Alignment Bays in 3D"
        description="Inspect Tyre Inventory, Office & Customer Lounge, 3D Wheel Alignment Bay with laser calibration rack, Wheel Balancing Area, Car Waiting Areas and Yard along Pudukkottai – Madurai Road."
        previewImage="/images/alignment-hero.jpg"
        highlights={['3D Alignment Bay', 'Wheel Balancing', 'Tyre Inventory', 'Office & Lounge', 'Car Waiting Area']}
      />

      {/* Gallery */}
      <section className="bg-white py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Gallery"
              title="Alignment Bay & Tyre Showroom"
              description="Representative studio photography until official branch imagery is supplied."
            />
            <Link to="/gallery" className="btn-outline-navy shrink-0">
              <span>Full Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10">
            <Gallery initialCategory="alignment" showFilters={false} limit={3} />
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

      {/* CTA */}
      <section className="bg-gujappa-charcoal py-16 text-white lg:py-20">
        <div className="container-gujappa flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
              {business.name}
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold uppercase sm:text-4xl">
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
