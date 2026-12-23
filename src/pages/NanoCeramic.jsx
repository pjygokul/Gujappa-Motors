import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { SectionHeading } from '../components/SectionHeading';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BranchHoursNote } from '../components/BranchHoursNote';
import { Gallery } from '../components/Gallery';
import { EmbeddedVirtualExperience } from '../components/virtual-workshop/EmbeddedVirtualExperience';
import { getBusinessById, BUSINESS_VERTICALS } from '../data/businesses';
import { NANO_CERAMIC_SOLUTIONS } from '../data/services';

export function NanoCeramic() {
  const business = getBusinessById('nano-ceramic');
  const otherVerticals = BUSINESS_VERTICALS.filter((item) => item.id !== 'nano-ceramic');

  return (
    <>
      <SEO
        title="GUJAPPA NANO CERAMIC — Ceramic, PPF & Graphene Coating"
        description="7+ years in the automotive protection field in Pudukkottai. Nano ceramic coating, paint protection film (PPF), graphene coating, polishing and exterior detailing."
        path="/nano-ceramic"
        image={business.heroImage}
      />

      {/* Cinematic Dark Detailing Hero */}
      <section className="relative overflow-hidden bg-gujappa-charcoal py-20 lg:py-28">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={business.heroImage}
            alt={business.imageAlt}
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171C25]/96 via-[#092B59]/78 to-[#171C25]/45" />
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
            <span className="font-medium text-gujappa-orange">Nano Ceramic</span>
          </nav>

          <div className="max-w-3xl">
            <motion.div
              initial={{ y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex flex-wrap items-center gap-3"
            >
              <span className="rounded bg-gujappa-orange px-2.5 py-1 font-heading text-[11px] font-bold tracking-[0.14em] text-white">
                {business.number}
              </span>
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-white">
                {business.name}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gujappa-orange/50 bg-gujappa-orange/15 px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.12em] text-gujappa-orange">
                <Award className="h-3 w-3" />
                {business.experienceLong}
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
                label="Enquire About Coating"
                size="lg"
              />
              <Link
                to="/virtual-workshop?facility=accessories-ceramic"
                className="btn-outline-light"
              >
                <span>Explore 3D Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#protection-solutions" className="btn-outline-light">
                <span>Explore Solutions</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
            <BranchHoursNote branchName={business.name} />
          </div>
        </div>
      </section>

      {/* A, B, C — Cinematic Protection Showcases */}
      <section id="protection-solutions" className="bg-white py-20 lg:py-28">
        <div className="container-gujappa space-y-20 lg:space-y-28">
          {NANO_CERAMIC_SOLUTIONS.map((solution, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <motion.article
                key={solution.id}
                initial={{ y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
              >
                <div className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : ''}`}>
                  <div className="relative overflow-hidden rounded-lg border border-gujappa-border shadow-card-hover">
                    <img
                      src={solution.image}
                      alt={solution.imageAlt}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <span className="absolute left-4 top-4 rounded bg-gujappa-orange px-3 py-1 font-heading text-xs font-bold tracking-[0.12em] text-white shadow">
                      {solution.code}
                    </span>
                  </div>
                </div>

                <div className={`lg:col-span-6 ${isReversed ? 'lg:order-1' : ''}`}>
                  <div className="section-eyebrow mb-3">
                    <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
                    <span>{solution.eyebrow}</span>
                  </div>
                  <h2 className="font-heading text-3xl font-bold text-gujappa-navy sm:text-4xl">
                    {solution.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                    {solution.description}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {solution.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5 text-sm text-gujappa-text">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gujappa-orange" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8">
                    <WhatsAppButton
                      branch={business.name}
                      service={solution.title}
                      label={`Enquire: ${solution.title}`}
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Dedicated 3D Virtual Experience */}
      <EmbeddedVirtualExperience
        facility="accessories-ceramic"
        title="Step Inside Our Nano Ceramic & PPF Studio in 3D"
        description="Tour our LED-lit Ceramic & Polishing Studios (including the Glass Door PPF bay), adjacent Car Fitting wing and Car Wash facilities on Pudukkottai – Madurai Road."
        previewImage="/images/nano-ceramic-hero.jpg"
        highlights={['2 Ceramic LED Studios', 'Glass Door PPF Bay', 'Car Wash Wing', 'Interactive 3D Tour']}
      />

      {/* Detailing Studio Gallery */}
      <section className="border-y border-gujappa-border bg-gujappa-silver py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Detailing Studio Gallery"
              title="Gloss Depth, Polishing & Surface Care"
              description="Representative detailing studio photography until official branch visuals are supplied."
            />
            <Link to="/gallery" className="btn-outline-navy shrink-0">
              <span>Full Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10">
            <Gallery
              initialCategory="ceramic"
              showFilters={false}
              columnsClass="sm:grid-cols-2"
            />
          </div>
        </div>
      </section>

      {/* Other Verticals */}
      <section className="bg-white py-16">
        <div className="container-gujappa">
          <SectionHeading eyebrow="GUJAPPA Ecosystem" title="Explore Other Verticals" />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {otherVerticals.map((item) => (
              <Link
                key={item.id}
                to={item.route}
                className="group flex flex-col justify-between rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-6 transition-all hover:-translate-y-1 hover:border-gujappa-orange/50 hover:bg-white hover:shadow-card"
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
      <section className="bg-automotive-grid bg-gujappa-charcoal py-16 text-white lg:py-20">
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
            label="Enquire About Coating"
            size="lg"
            showArrow
          />
        </div>
      </section>
    </>
  );
}
