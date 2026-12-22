import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { SEO } from './SEO';
import { SectionHeading } from './SectionHeading';
import { ServiceCard } from './ServiceCard';
import { WhatsAppButton } from './WhatsAppButton';
import { Gallery } from './Gallery';
import { BUSINESS_VERTICALS } from '../data/businesses';

/**
 * Shared architectural template for the 4 dedicated GUJAPPA business pages.
 * Keeps parent brand identity unified while showcasing each vertical's unique
 * photography, service catalog, gallery subset, and WhatsApp enquiry flows.
 */
export function BusinessVerticalPage({
  business,
  services,
  galleryCategory,
  seoDescription,
  editorialTitle,
  editorialCopy,
  editorialImage,
  processSteps,
}) {
  const otherVerticals = BUSINESS_VERTICALS.filter((item) => item.id !== business.id);

  return (
    <>
      <SEO
        title={`${business.name} — Pudukkottai`}
        description={seoDescription}
        path={business.route}
        image={business.heroImage}
      />

      {/* Vertical Hero */}
      <section className="relative overflow-hidden bg-gujappa-navy-deep py-20 lg:py-28">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={business.heroImage}
            alt={business.imageAlt}
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061D3D]/95 via-[#092B59]/82 to-[#061D3D]/45" />
        </div>

        <div className="container-gujappa relative z-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-slate-300">
            <Link to="/" className="transition-colors hover:text-gujappa-orange">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <Link to="/businesses" className="transition-colors hover:text-gujappa-orange">
              Our Businesses
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-medium text-gujappa-orange">{business.shortName}</span>
          </nav>

          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-4 flex items-center gap-3"
            >
              <span className="rounded bg-gujappa-orange px-2.5 py-1 font-heading text-[11px] font-bold tracking-[0.14em] text-white">
                {business.number}
              </span>
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
                {business.name}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-heading text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-[3.5rem]"
            >
              {business.heroHeading}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              {business.heroDescription}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <WhatsAppButton
                branch={business.name}
                label={`Enquire with ${business.shortName}`}
                size="lg"
              />
              <a href="#services" className="btn-outline-light">
                <span>View Services</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Editorial Overview */}
      <section className="py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                <img
                  src={editorialImage}
                  alt={business.imageAlt}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="section-eyebrow mb-3.5">
                <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
                <span>{business.accentLabel}</span>
              </div>
              <h2 className="font-heading text-3xl font-bold leading-[1.18] text-gujappa-navy sm:text-[2.3rem]">
                {editorialTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gujappa-muted">{editorialCopy}</p>

              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {business.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5 text-sm text-gujappa-text">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gujappa-orange" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="bg-light-grid border-y border-gujappa-border bg-gujappa-silver py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Proposed Service Scope"
              title={`${business.name} Services`}
              description="Each service enquiry connects you directly with our team via WhatsApp for guidance and scheduling."
            />
            <WhatsAppButton
              branch={business.name}
              label="Discuss Requirements"
              variant="navy"
              className="shrink-0"
            />
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                branchName={business.name}
                index={index}
              />
            ))}
          </div>

          <p className="mt-8 text-xs text-gujappa-muted">
            * Listed service categories represent proposed offerings and remain configurable
            subject to GUJAPPA management confirmation.
          </p>
        </div>
      </section>

      {/* Simple Process Strip */}
      {processSteps && (
        <section className="py-20 lg:py-24">
          <div className="container-gujappa">
            <SectionHeading
              eyebrow="Service Approach"
              title="Structured Care from Enquiry to Handover"
              align="center"
            />
            <div className="mt-12 grid gap-6 sm:grid-cols-3">
              {processSteps.map((step, idx) => (
                <div
                  key={step.title}
                  className="rounded-lg border border-gujappa-border bg-white p-7 shadow-sm"
                >
                  <span className="font-heading text-2xl font-bold text-gujappa-orange">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-3 font-heading text-lg font-semibold text-gujappa-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gujappa-muted">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery Subset */}
      <section className="border-t border-gujappa-border bg-white py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Gallery"
              title={`Inside ${business.shortName}`}
              description="Representative visual showcase until official branch photographs are updated."
            />
            <Link to="/gallery" className="btn-outline-navy shrink-0">
              <span>Full Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10">
            <Gallery
              initialCategory={galleryCategory}
              showFilters={false}
              limit={3}
              columnsClass="sm:grid-cols-2 lg:grid-cols-3"
            />
          </div>
        </div>
      </section>

      {/* Explore Other GUJAPPA Verticals */}
      <section className="bg-gujappa-silver py-16 lg:py-20">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="One Brand · Four Verticals"
            title="Explore Other GUJAPPA Divisions"
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {otherVerticals.map((item) => (
              <Link
                key={item.id}
                to={item.route}
                className="group flex flex-col justify-between rounded-lg border border-gujappa-border bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gujappa-orange/50 hover:shadow-card"
              >
                <div>
                  <span className="font-heading text-[11px] font-bold text-gujappa-orange">
                    {item.number}
                  </span>
                  <h3 className="mt-1.5 font-heading text-base font-bold text-gujappa-navy group-hover:text-gujappa-orange">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-gujappa-muted">
                    {item.subtitle}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-gujappa-navy group-hover:text-gujappa-orange">
                  <span>Visit Vertical</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-automotive-grid bg-gujappa-navy py-16 text-white lg:py-20">
        <div className="container-gujappa flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
              Direct WhatsApp Assistance
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight sm:text-4xl">
              Need assistance from {business.name}?
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Message our team directly with your car model and service requirement.
            </p>
          </div>
          <WhatsAppButton
            branch={business.name}
            label={`Contact ${business.shortName} on WhatsApp`}
            size="lg"
            showArrow
            className="shrink-0"
          />
        </div>
      </section>
    </>
  );
}
