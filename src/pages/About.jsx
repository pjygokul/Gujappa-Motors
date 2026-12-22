import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, ShieldCheck, Layers, Users, Compass } from 'lucide-react';
import { SEO } from '../components/SEO';
import { SectionHeading } from '../components/SectionHeading';
import { JourneyTimeline } from '../components/JourneyTimeline';
import { InfrastructureScale } from '../components/InfrastructureScale';
import { CertificateGallery } from '../components/CertificateGallery';
import { PartnerLogoSlot } from '../components/PartnerLogoSlot';
import { DoorstepPickup } from '../components/DoorstepPickup';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BRAND_HIGHLIGHTS, BUSINESS_VERTICALS } from '../data/businesses';
import { PRODUCT_BRAND_SLOTS } from '../data/history';
import { CONTACT_CONFIG } from '../data/contact';

const PILLARS = [
  {
    icon: Layers,
    title: 'One Unified Brand',
    description:
      'Four specialised divisions brought together under one consistent corporate identity and customer-first mindset.',
  },
  {
    icon: Compass,
    title: "Pudukkottai's Identity",
    description:
      'Dedicated to serving passenger vehicle owners across Pudukkottai, Tamil Nadu with approachable, structured automotive care.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality-Focused Approach',
    description:
      'Disciplined inspection, clean execution and transparent communication prior to every service recommendation.',
  },
  {
    icon: Users,
    title: 'Direct Communication',
    description:
      'Straightforward WhatsApp enquiries allow drivers to connect with the right vertical quickly without unnecessary forms.',
  },
];

export function About() {
  return (
    <>
      <SEO
        title="About GUJAPPA — History, Scale & Recognitions"
        description="Explore GUJAPPA's journey from a 2006 car wash in Pudukkottai to a complete automotive destination across Motors, Accessories, Alignment and Nano Ceramic."
        path="/about"
        image="/images/about-workshop.jpg"
      />

      {/* Page Hero */}
      <section className="bg-automotive-grid bg-gujappa-navy py-20 text-white lg:py-24">
        <div className="container-gujappa">
          <div className="max-w-3xl">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>About GUJAPPA</span>
            </span>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.1] sm:text-5xl">
              {BRAND_HIGHLIGHTS.supportingStatement}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              {BRAND_HIGHLIGHTS.mainTagline} Four specialised automotive verticals united
              under one trusted name in Pudukkottai, Tamil Nadu.
            </p>
          </div>
        </div>
      </section>

      {/* Brand Introduction Split */}
      <section className="py-20 lg:py-24">
        <div className="container-gujappa grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ x: -16 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-lg border border-gujappa-border shadow-card">
              <img
                src="/images/about-workshop.jpg"
                alt="Clean automotive workshop bay inside GUJAPPA"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ x: 16 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-gujappa-orange-soft px-3.5 py-1.5 text-xs font-semibold text-gujappa-navy">
              <MapPin className="h-3.5 w-3.5 text-gujappa-orange" />
              <span>{CONTACT_CONFIG.locationFull}</span>
            </div>
            <h2 className="mt-5 font-heading text-3xl font-bold leading-tight text-gujappa-navy sm:text-[2.2rem]">
              Complete Automotive Solutions Under One Roof
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
              GUJAPPA began in 2006 as a focused car wash service and grew steadily into
              four specialised automotive divisions under one recognisable parent brand.
              From routine servicing and accident repairs to accessories, 3D wheel
              alignment, tyre sales and nano ceramic protection, drivers turn to one
              unified destination.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {BUSINESS_VERTICALS.map((v) => (
                <Link
                  key={v.id}
                  to={v.route}
                  className="rounded-md border border-gujappa-border bg-gujappa-silver/50 px-4 py-3 font-heading text-xs font-bold uppercase tracking-[0.06em] text-gujappa-navy transition-colors hover:border-gujappa-orange hover:text-gujappa-orange"
                >
                  <span className="mr-1.5 text-gujappa-orange">{v.number}</span>
                  {v.shortName}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* A. OUR JOURNEY — Interactive Timeline */}
      <JourneyTimeline />

      {/* B. INFRASTRUCTURE & SCALE — Dark Presentation Section */}
      <InfrastructureScale />

      {/* C. CERTIFICATIONS & RECOGNITIONS */}
      <CertificateGallery />

      {/* E. BRAND PARTNERSHIPS */}
      <section id="brand-partnerships" className="bg-white py-20 lg:py-24">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Brand Partnerships"
            title="Product & Accessory Brand Partners"
            description="Supplied automotive product and accessory partner logos display automatically once placed inside public/partners/brands/."
            align="center"
          />

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {PRODUCT_BRAND_SLOTS.map((slot) => (
              <PartnerLogoSlot key={slot.id} src={slot.src} label={slot.label} theme="light" />
            ))}
          </div>

          <p className="mt-6 text-center text-[11px] text-gujappa-muted">
            * Brand logos represent supplied product or accessory associations only and do
            not imply official dealership or authorised service status without management
            confirmation.
          </p>
        </div>
      </section>

      {/* Brand Pillars */}
      <section className="border-t border-gujappa-border bg-gujappa-silver py-20 lg:py-24">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Our Philosophy"
            title="Principles That Guide Every Vertical"
            align="center"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-lg border border-gujappa-border bg-white p-6 shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-gujappa-navy text-gujappa-orange">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-semibold text-gujappa-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gujappa-muted">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. DOORSTEP PICKUP & DROP */}
      <DoorstepPickup />

      {/* Bottom CTA */}
      <section className="bg-gujappa-navy py-16 text-white">
        <div className="container-gujappa flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-heading text-2xl font-bold sm:text-3xl">
              Have a question about our automotive divisions?
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Reach out directly on WhatsApp and our team will guide you to the right branch.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <WhatsAppButton label="Contact GUJAPPA on WhatsApp" size="lg" showArrow />
            <Link to="/businesses" className="btn-outline-light">
              <span>Our Businesses</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
