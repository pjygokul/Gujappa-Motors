import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Layers,
  Target,
  ShieldCheck,
  Users,
  Sparkles,
  Quote,
  MessageCircle,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { Hero } from '../components/Hero';
import { SectionHeading } from '../components/SectionHeading';
import { BusinessCard } from '../components/BusinessCard';
import { InfrastructureScale } from '../components/InfrastructureScale';
import { JourneyTimeline } from '../components/JourneyTimeline';
import { CertificateGallery } from '../components/CertificateGallery';
import { DoorstepPickup } from '../components/DoorstepPickup';
import { Gallery } from '../components/Gallery';
import { WhatsAppButton } from '../components/WhatsAppButton';
import {
  BRAND_HIGHLIGHTS,
  BUSINESS_VERTICALS,
} from '../data/businesses';
import { FEATURED_SERVICES, TESTIMONIAL_PLACEHOLDERS } from '../data/services';
import { buildWhatsAppUrl } from '../data/contact';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Layers,
    title: 'Comprehensive Automotive Solutions',
    description:
      'Access servicing, accident repairs, accessories, 3D alignment, tyres and paint protection through one unified brand destination.',
  },
  {
    icon: Target,
    title: 'Specialised Business Verticals',
    description:
      'Four focused divisions ensure each vehicle requirement is handled inside a dedicated operational environment.',
  },
  {
    icon: ShieldCheck,
    title: 'Multi-Brand & Insurance Support',
    description:
      'Service coverage spanning 14 automobile brands alongside insurance claim assistance for accident restoration at GUJAPPA Motors.',
  },
  {
    icon: Users,
    title: 'Customer-Focused Assistance',
    description:
      'Direct WhatsApp enquiries make it easy for car owners to connect with the right GUJAPPA vertical without delays.',
  },
  {
    icon: Sparkles,
    title: 'Quality-Oriented Workmanship',
    description:
      'Attention to detail across mechanical work, tin work & painting, interior fitments, wheel alignment and exterior protection.',
  },
];

export function Home() {
  return (
    <>
      <SEO
        title="Pudukkottai's Identity — Complete Automotive Solutions"
        description="GUJAPPA brings together Motors, Accessories, 3D Wheel Alignment, Tyres and Nano Ceramic Coating in Pudukkottai, Tamil Nadu. Everything Your Car Needs. All Under One Roof."
        path="/"
      />

      {/* SECTION 01 – HERO */}
      <Hero />

      {/* SECTION 02 – INFRASTRUCTURE & SCALE (DARK CORPORATE SECTION) */}
      <InfrastructureScale />

      {/* SECTION 03 – ABOUT GUJAPPA */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-gujappa">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                <img
                  src="/images/about-workshop.jpg"
                  alt="Modern multi-brand automotive service workshop interior"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-md border border-gujappa-border bg-gujappa-silver px-5 py-3.5 sm:absolute sm:-bottom-6 sm:right-6 sm:mt-0 sm:w-auto sm:gap-5 sm:bg-white sm:shadow-card">
                <div>
                  <span className="block font-heading text-xs font-bold uppercase tracking-[0.14em] text-gujappa-orange">
                    {BRAND_HIGHLIGHTS.mainTagline}
                  </span>
                  <span className="font-heading text-sm font-semibold text-gujappa-navy">
                    4 Specialised Verticals · Pudukkottai
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="section-eyebrow mb-3.5">
                <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
                <span>About GUJAPPA</span>
              </div>
              <h2 className="font-heading text-3xl font-bold leading-[1.15] text-gujappa-navy sm:text-4xl lg:text-[2.6rem]">
                More Than Just Automotive Services.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-gujappa-muted sm:text-[1.0625rem]">
                GUJAPPA is a comprehensive automotive business in Pudukkottai, Tamil Nadu,
                bringing together four specialised verticals under one cohesive brand
                identity: Motors, Accessories, Alignment and Nano Ceramic.
              </p>
              <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                Whether your vehicle needs periodic servicing, accident restoration and
                painting, interior and audio customisation, 3D wheel alignment and tyres,
                or ceramic, PPF and graphene protection, every solution lives under one roof.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/about" className="btn-navy">
                  <span>Explore More</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/businesses" className="btn-outline-navy">
                  <span>View Verticals</span>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 04 – OUR BUSINESS VERTICALS */}
      <section className="bg-light-grid border-y border-gujappa-border bg-gujappa-silver py-20 lg:py-28">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Our Businesses"
              title="Everything Your Car Needs. One Destination."
              description="Explore each dedicated GUJAPPA vertical — its experience, specialised capabilities and direct WhatsApp enquiry channel."
            />
            <Link to="/businesses" className="btn-outline-navy shrink-0">
              <span>Compare All Verticals</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BUSINESS_VERTICALS.map((business, idx) => (
              <BusinessCard key={business.id} business={business} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 05 – WHY CHOOSE GUJAPPA? */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-gujappa">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <SectionHeading
                eyebrow="Why Choose GUJAPPA"
                title="One Destination. Complete Automotive Solutions."
                description="Built to bring together servicing, customisation, alignment and protection under one trusted identity in Pudukkottai."
              />
              <div className="mt-8 hidden rounded-lg border border-gujappa-border bg-gujappa-navy p-7 text-white lg:block">
                <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-gujappa-orange">
                  Direct Assistance
                </span>
                <p className="mt-3 font-heading text-lg font-semibold leading-snug">
                  Motors, Accessories, Alignment &amp; Nano Ceramic connected seamlessly.
                </p>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-[0.11em] text-gujappa-orange transition-colors hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Speak With Our Team</span>
                </a>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {WHY_CHOOSE_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const isLast = idx === WHY_CHOOSE_ITEMS.length - 1;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.055 }}
                    transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-lg border border-gujappa-border bg-white p-6 transition-all duration-300 hover:border-gujappa-orange/45 hover:shadow-card sm:p-7 ${
                      isLast ? 'sm:col-span-2 lg:flex lg:items-start lg:gap-6' : ''
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-gujappa-navy text-gujappa-orange">
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </div>
                    <div className={isLast ? 'mt-4 lg:mt-0' : 'mt-5'}>
                      <h3 className="font-heading text-lg font-semibold text-gujappa-navy">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-gujappa-muted">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 06 – FEATURED SERVICES */}
      <section className="border-t border-gujappa-border bg-gujappa-silver py-20 lg:py-28">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Featured Services"
            title="Specialised Care Across All Four Verticals"
            description="A curated preview spanning servicing, tin work & painting, accessories, 3D alignment, tyres, ceramic, PPF and graphene coating."
            align="center"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_SERVICES.map((service, idx) => (
              <motion.article
                key={service.id}
                initial={{ y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.5, delay: (idx % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-gujappa-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
              >
                <Link to={service.route} className="relative block aspect-[16/10] overflow-hidden bg-gujappa-navy-soft">
                  <img
                    src={service.image}
                    alt={`${service.title} — ${service.verticalName}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded bg-gujappa-navy/92 px-2.5 py-1 font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                    {service.verticalName}
                  </span>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-heading text-lg font-semibold text-gujappa-navy group-hover:text-gujappa-orange">
                    <Link to={service.route}>{service.title}</Link>
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-gujappa-muted">
                    {service.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-gujappa-border pt-4">
                    <Link
                      to={service.route}
                      className="inline-flex items-center gap-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-gujappa-navy transition-colors hover:text-gujappa-orange"
                    >
                      <span>Explore Division</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={buildWhatsAppUrl({
                        branch: service.verticalName,
                        service: service.title,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-gujappa-orange hover:text-gujappa-orange-hover"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Enquire</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 07 – OUR JOURNEY TIMELINE */}
      <JourneyTimeline />

      {/* SECTION 08 – CERTIFICATIONS & RECOGNITIONS */}
      <CertificateGallery />

      {/* SECTION 09 – DOORSTEP PICKUP & DROP */}
      <DoorstepPickup />

      {/* SECTION 10 – AUTOMOTIVE GALLERY */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Automotive Gallery"
              title="Inside the GUJAPPA Experience"
              description="Representative workshop, paint booth, accessories, alignment, tyre and PPF visuals. Click any image to open the full lightbox."
            />
            <Link to="/gallery" className="btn-outline-navy shrink-0">
              <span>View Full Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            <Gallery limit={6} showFilters={true} />
          </div>
        </div>
      </section>

      {/* SECTION 08 – CUSTOMER TESTIMONIALS (HONEST PLACEHOLDERS) */}
      <section className="border-y border-gujappa-border bg-gujappa-silver py-20 lg:py-24">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Customer Voices"
            title="Client Testimonials"
            description="Authentic customer reviews will appear here as they are collected and verified by GUJAPPA."
            align="center"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIAL_PLACEHOLDERS.map((item, idx) => (
              <motion.blockquote
                key={item.id}
                initial={{ y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="flex h-full flex-col rounded-lg border border-dashed border-gujappa-navy/20 bg-white p-7 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <Quote className="h-6 w-6 text-gujappa-orange/80" />
                  <span className="rounded bg-gujappa-silver px-2.5 py-1 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-gujappa-muted">
                    Placeholder
                  </span>
                </div>
                <p className="mt-5 flex-1 text-sm italic leading-relaxed text-gujappa-text">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-6 border-t border-gujappa-border pt-4">
                  <p className="font-heading text-xs font-semibold uppercase tracking-[0.08em] text-gujappa-navy">
                    {item.author}
                  </p>
                  <p className="mt-0.5 text-xs text-gujappa-muted">{item.meta}</p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 09 – CONTACT CTA */}
      <section className="bg-automotive-grid relative overflow-hidden bg-gujappa-charcoal py-20 text-white lg:py-24">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gujappa-orange/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-gujappa relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>Ready to Connect</span>
            </span>
            <h2 className="mt-4 font-heading text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
              Your Car Deserves the GUJAPPA Experience.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Connect with our team for your automotive service requirements.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <WhatsAppButton
              label="Contact GUJAPPA on WhatsApp"
              size="lg"
              showArrow
            />
            <Link to="/contact" className="btn-outline-light">
              <span>Contact Details</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
