import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Layers,
  Target,
  CarFront,
  ShieldCheck,
  Users,
  HeartHandshake,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { Hero } from '../components/Hero';
import { InfrastructureScale } from '../components/InfrastructureScale';
import { SectionHeading } from '../components/SectionHeading';
import { BusinessCard } from '../components/BusinessCard';
import { JourneyTimeline } from '../components/JourneyTimeline';
import { EmbeddedVirtualExperience } from '../components/virtual-workshop/EmbeddedVirtualExperience';
import { CertificateGallery } from '../components/CertificateGallery';
import { Gallery } from '../components/Gallery';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BRAND_HIGHLIGHTS, BUSINESS_VERTICALS } from '../data/businesses';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Layers,
    title: 'Complete Automotive Solutions',
    description:
      'Every essential vehicle service brought together under one unified brand in Pudukkottai.',
  },
  {
    icon: Target,
    title: 'Four Specialised Verticals',
    description:
      'Dedicated divisions for Accessories, Motors, Wheel Alignment and Nano Ceramic care.',
  },
  {
    icon: CarFront,
    title: 'Multi-Brand Support',
    description:
      'Structured servicing and repair support spanning 17+ passenger vehicle brands and other makes.',
  },
  {
    icon: ShieldCheck,
    title: 'Insurance Claim Assistance',
    description:
      'Coordinated accident repair and claim assistance at GUJAPPA Motors.',
  },
  {
    icon: Users,
    title: 'Experienced Technicians',
    description:
      'Skilled workshop and installation teams dedicated to careful workmanship.',
  },
  {
    icon: HeartHandshake,
    title: 'Customer-Focused Service',
    description:
      'Clear communication, honest guidance and direct WhatsApp enquiry support.',
  },
];

export function Home() {
  return (
    <>
      <SEO
        title="Pudukkottai's Identity — Complete Automotive Solutions"
        description="GUJAPPA brings together Accessories, Motors, Wheel Alignment and Nano Ceramic in Pudukkottai, Tamil Nadu. Complete Automotive Solutions Under One Roof."
        path="/"
      />

      {/* 01 – HERO SECTION */}
      <Hero />

      {/* 02 – INFRASTRUCTURE & SCALE */}
      <InfrastructureScale />

      {/* 03 – ABOUT GUJAPPA */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-gujappa">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ x: -20 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-6"
            >
              <div className="overflow-hidden rounded-lg border border-gujappa-border shadow-card">
                <img
                  src="/images/about-workshop.jpg"
                  alt="GUJAPPA modern multi-brand automotive facility in Pudukkottai"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-center rounded-md border border-gujappa-border bg-gujappa-silver px-5 py-3.5 sm:absolute sm:-bottom-6 sm:right-6 sm:mt-0 sm:bg-white sm:shadow-card">
                <div>
                  <span className="block font-heading text-xs font-bold uppercase tracking-[0.14em] text-gujappa-orange">
                    Est. 2006
                  </span>
                  <span className="font-heading text-sm font-semibold text-gujappa-navy">
                    Pudukkottai, Tamil Nadu
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: 20 }}
              whileInView={{ x: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="section-eyebrow mb-3.5">
                <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
                <span>About GUJAPPA</span>
              </div>
              <h2 className="font-heading text-3xl font-bold leading-[1.15] text-gujappa-navy sm:text-4xl lg:text-[2.6rem]">
                From a Car Wash in 2006 to Pudukkottai&apos;s Automotive Hub.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-gujappa-muted sm:text-[1.0625rem]">
                Established in 2006 as a small car wash service with five employees,
                GUJAPPA has grown into a trusted automotive destination bringing together
                Accessories, Motors, Wheel Alignment and Nano Ceramic under one unified
                corporate identity.
              </p>
              <p className="mt-4 text-base leading-relaxed text-gujappa-muted">
                {BRAND_HIGHLIGHTS.supportingStatement} Built on steady expansion,
                dependable workmanship and long-standing customer relationships across
                Pudukkottai.
              </p>

              <div className="mt-8">
                <Link to="/about" className="btn-navy">
                  <span>Explore More</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 04 – OUR BUSINESSES (FOUR PREMIUM CARDS) */}
      <section className="bg-light-grid border-y border-gujappa-border bg-gujappa-silver py-20 lg:py-28">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Our Businesses"
            title="Everything Your Car Needs. One Destination."
            description="Select any division below to explore its complete service portfolio, capabilities and WhatsApp enquiry channel."
            align="center"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BUSINESS_VERTICALS.map((business, idx) => (
              <BusinessCard key={business.id} business={business} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 05 – WHY CHOOSE GUJAPPA? */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Why Choose GUJAPPA"
            title="Built Around Trust, Scale & Craftsmanship."
            description="Focused on dependable automotive care and transparent communication across every division."
            align="center"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.06 }}
                  className="rounded-lg border border-gujappa-border bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gujappa-orange/45 hover:shadow-card"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-gujappa-navy text-gujappa-orange">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-semibold text-gujappa-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gujappa-muted">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 06 – OUR JOURNEY TIMELINE (2006 TO PRESENT) */}
      <JourneyTimeline />

      {/* 07 – VIRTUAL WORKSHOP EXPERIENCE */}
      <EmbeddedVirtualExperience
        facility="master"
        title="Explore Our 3D Virtual Campus"
        description="Take an interactive aerial and first-person tour across all three GUJAPPA facilities along Pudukkottai – Madurai Road — from Malaiyeedu Roundabout to TVS Roundabout."
        previewImage="/images/motors-hero.jpg"
        highlights={[
          'Master Campus Map',
          'GUJAPPA MOTORS (20 Zones)',
          'Accessories & Ceramic (21 Zones)',
          'Wheel Alignment (8 Zones)',
        ]}
      />

      {/* 08 – CERTIFICATIONS & RECOGNITIONS */}
      <CertificateGallery />

      {/* 09 – GALLERY (Genuine customer reviews will be added once verified) */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Gallery"
              title="Inside GUJAPPA"
              description="Representative studio photography displayed until verified Pudukkottai workshop photos and customer reviews are supplied."
            />
            <Link to="/gallery" className="btn-outline-navy shrink-0">
              <span>View Full Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            <Gallery limit={6} showFilters={false} />
          </div>
        </div>
      </section>

      {/* 10 – CONTACT CTA (Footer rendered below via MainLayout) */}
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
              Connect with our team in Pudukkottai for your automotive requirements.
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
