import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Award,
  Volume2,
  Lightbulb,
  Car,
  Zap,
  ShieldCheck,
  Armchair,
  Camera,
  Briefcase,
  MessageCircle,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { SectionHeading } from '../components/SectionHeading';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BranchHoursNote } from '../components/BranchHoursNote';
import { Gallery } from '../components/Gallery';
import { EmbeddedVirtualExperience } from '../components/virtual-workshop/EmbeddedVirtualExperience';
import { getBusinessById, BUSINESS_VERTICALS } from '../data/businesses';
import { ACCESSORIES_CATEGORIES, ACCESSORY_BRAND_GROUPS } from '../data/services';
import { buildWhatsAppUrl } from '../data/contact';

const ACCESSORY_ICONS = {
  Volume2,
  Lightbulb,
  Car,
  Zap,
  ShieldCheck,
  Armchair,
  Camera,
  Briefcase,
};

const ALL_ACCESSORY_BRANDS = Array.from(
  new Set(ACCESSORY_BRAND_GROUPS.flatMap((group) => group.brands))
);

export function Accessories() {
  const business = getBusinessById('accessories');
  const otherVerticals = BUSINESS_VERTICALS.filter((item) => item.id !== 'accessories');

  return (
    <>
      <SEO
        title="GUJAPPA ACCESSORIES — Upgrade Your Drive. Enhance Your Experience."
        description="20+ years in automotive accessories in Pudukkottai. Audio & entertainment, lighting, exterior styling, car horns, window films, interior, safety and utility accessories."
        path="/accessories"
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
            <span className="font-medium text-gujappa-orange">Accessories</span>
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
              className="font-heading text-4xl font-extrabold leading-[1.06] text-white sm:text-5xl lg:text-[3.4rem]"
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
                label="Enquire About Accessories"
                size="lg"
              />
              <Link
                to="/virtual-workshop?facility=accessories-ceramic"
                className="btn-outline-light"
              >
                <span>Explore 3D Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#accessory-categories" className="btn-outline-light">
                <span>Browse 8 Categories</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
            <BranchHoursNote branchName={business.name} />
          </div>
        </div>
      </section>

      {/* Experience Highlight Strip */}
      <section className="border-b border-gujappa-border bg-white py-16">
        <div className="container-gujappa grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>Two Decades of Fitment Expertise</span>
            </span>
            <h2 className="mt-3 font-heading text-3xl font-bold text-gujappa-navy sm:text-4xl">
              20+ Years in Automotive Accessories
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-gujappa-muted sm:text-base">
              Clean installation matters just as much as the product itself. Explore all
              eight accessory and customisation categories below — from audio, lighting
              and exterior styling to window films, safety tech and daily cabin utility.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-7">
            <div className="overflow-hidden rounded-lg border border-gujappa-border shadow-card">
              <img
                src="/images/accessories-card.jpg"
                alt="Upgraded luxury cockpit with touchscreen infotainment and leather seats"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-lg border border-gujappa-border shadow-card">
              <img
                src="/images/gallery-audio.jpg"
                alt="Door speaker grille and custom floor mat finish"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content First: All 8 Product & Service Categories */}
      <section id="accessory-categories" className="bg-light-grid border-b border-gujappa-border bg-gujappa-silver py-20 lg:py-24">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Product & Service Categories"
            title="Comprehensive Accessories Under One Roof"
            description="Browse our full range across 8 specialised categories — select any category to enquire about options matched to your vehicle."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {ACCESSORIES_CATEGORIES.map((category) => {
              const Icon = ACCESSORY_ICONS[category.iconName] || Car;
              return (
                <article
                  key={category.id}
                  className="flex h-full flex-col rounded-lg border border-gujappa-border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gujappa-orange/45 hover:shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md bg-gujappa-navy text-gujappa-orange">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded bg-gujappa-orange-soft px-2.5 py-1 font-heading text-[11px] font-bold text-gujappa-orange">
                      {category.code}
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-lg font-bold leading-snug text-gujappa-navy">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-gujappa-muted">
                    {category.description}
                  </p>

                  <ul className="mt-5 flex-1 space-y-2 border-t border-gujappa-border pt-4">
                    {category.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-gujappa-text">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gujappa-orange" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 border-t border-gujappa-border pt-4">
                    <a
                      href={buildWhatsAppUrl({ branch: business.name, service: category.title })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-gujappa-navy transition-colors hover:text-gujappa-orange"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-gujappa-orange" />
                      <span>Enquire on WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dedicated 3D Virtual Experience */}
      <EmbeddedVirtualExperience
        facility="accessories-ceramic"
        title="Tour Our Accessories & Fitting Studio in 3D"
        description="Explore Leather Inventory & Seat Fitting, Glass Tint, Stickering Area, 5-bay Car Fitting Area, Showroom, Customer Lounge and Entry Gate along Pudukkottai – Madurai Road."
        previewImage="/images/accessories-hero.jpg"
        highlights={['5 Fitting Bays', 'Glass Tint & Stickering', 'Leather & Seat Fitting', 'Entry Gate']}
      />

      {/* Dedicated Accessories Gallery */}
      <section className="bg-white py-20 lg:py-24">
        <div className="container-gujappa">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Accessories Gallery"
              title="Showroom & Cabin Inspiration"
              description="Representative interior and customisation visuals until official GUJAPPA showroom photography is added."
            />
            <Link to="/gallery" className="btn-outline-navy shrink-0">
              <span>Full Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10">
            <Gallery
              initialCategory="accessories"
              showFilters={false}
              columnsClass="sm:grid-cols-2"
            />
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

      {/* Our Brands — Placed Immediately Before Contact / WhatsApp CTA */}
      <section id="our-brands" className="overflow-hidden border-t border-gujappa-border bg-gujappa-navy py-20 text-white lg:py-24">
        <div className="container-gujappa">
          <SectionHeading
            eyebrow="Our Brands"
            title="Available Across Leading Accessory Brands"
            description="Our service scope spans far beyond any single brand — here is a showcase of notable brands currently featured across categories."
            theme="dark"
            align="center"
          />
        </div>

        {/* Horizontal Scrolling Brand Carousel */}
        <div className="mt-10 border-y border-white/10 bg-gujappa-navy-deep/70 py-4">
          <div className="animate-brand-marquee flex items-center gap-9 pr-9">
            {[...ALL_ACCESSORY_BRANDS, ...ALL_ACCESSORY_BRANDS].map((brand, i) => (
              <span
                key={`${brand}-${i}`}
                className="flex shrink-0 items-center gap-9 font-heading text-sm font-bold uppercase tracking-[0.14em] text-white/90"
              >
                <span>{brand}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-gujappa-orange" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>

        {/* Organised Brand Grid */}
        <div className="container-gujappa mt-12">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {ACCESSORY_BRAND_GROUPS.map((group) => (
              <div
                key={group.id}
                className={`flex flex-col rounded-lg border border-white/15 bg-white/5 p-6 backdrop-blur-sm transition-colors hover:border-gujappa-orange/50 ${
                  group.id === 'audio-entertainment' ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <h3 className="font-heading text-sm font-bold uppercase tracking-[0.12em] text-gujappa-orange">
                  {group.title}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {group.brands.map((brand) => (
                    <span
                      key={`${group.id}-${brand}`}
                      className="rounded-md bg-white px-3.5 py-2 font-heading text-xs font-bold tracking-[0.03em] text-gujappa-navy shadow-sm transition-colors hover:bg-gujappa-orange hover:text-white"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-7 text-center text-xs italic text-slate-300">
            Brand availability and product selection may vary.
          </p>
        </div>
      </section>

      {/* Final WhatsApp Enquiry CTA */}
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
            label="Enquire About Accessories"
            size="lg"
            showArrow
          />
        </div>
      </section>
    </>
  );
}
