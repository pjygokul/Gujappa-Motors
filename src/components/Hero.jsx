import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { BRAND_HIGHLIGHTS } from '../data/businesses';
import { CONTACT_CONFIG } from '../data/contact';
import { WhatsAppButton } from './WhatsAppButton';

export function Hero() {
  const heroRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', prefersReducedMotion ? '0%' : '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, prefersReducedMotion ? 1.02 : 1.08]);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[calc(100vh-76px)] max-h-[900px] w-full items-center overflow-hidden bg-gujappa-navy-deep"
    >
      {/* Background photograph with subtle scroll parallax */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0"
      >
        <img
          src="/images/hero-automotive.jpg"
          alt="Luxury dark navy SUV inside an ultra-modern automotive studio"
          className="h-full w-full object-cover object-center"
          loading="eager"
          decoding="async"
        />
      </motion.div>

      {/* Architectural deep navy directional scrim for effortless legibility */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061D3D]/95 via-[#092B59]/80 to-[#061D3D]/35"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061D3D]/80 via-transparent to-[#061D3D]/25"
        aria-hidden="true"
      />

      {/* Subtle architectural accent rule */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 top-0 w-1 bg-gujappa-orange/90 sm:w-1.5"
        aria-hidden="true"
      />

      <div className="container-gujappa relative z-10 py-16 lg:py-24">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5 text-gujappa-orange" />
            <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.18em] text-white/95">
              {CONTACT_CONFIG.locationFull}
            </span>
          </div>

          <p className="flex items-center gap-3 font-heading text-xs font-bold uppercase tracking-[0.26em] text-gujappa-orange sm:text-sm">
            <span className="inline-block h-[2px] w-8 bg-gujappa-orange" aria-hidden="true" />
            <span>{BRAND_HIGHLIGHTS.heroHeading}</span>
          </p>

          <motion.h1
            initial={{ y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 flex items-center gap-4 font-heading text-[clamp(3.1rem,8vw,6.2rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-white sm:gap-5"
          >
            <img
              src="/logos/gujappa-g-mark.png"
              alt="GUJAPPA G emblem"
              className="h-[0.92em] w-[0.92em] shrink-0 object-contain drop-shadow-[0_10px_24px_rgba(244,119,0,0.3)]"
            />
            <span>{BRAND_HIGHLIGHTS.brandName}</span>
          </motion.h1>

          <p className="mt-5 font-heading text-base font-bold uppercase tracking-[0.16em] text-white sm:text-lg lg:text-xl">
            {BRAND_HIGHLIGHTS.supportingHeading}
          </p>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200/95 sm:text-[1.0625rem]">
            {BRAND_HIGHLIGHTS.heroDescription}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/businesses" className="btn-primary">
              <span>Explore Our Businesses</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppButton
              label="WhatsApp Enquiry"
              variant="outlineLight"
              size="md"
            />
          </div>
        </div>

        {/* Bottom quick vertical strip */}
        <div className="mt-14 grid max-w-4xl grid-cols-2 gap-3 border-t border-white/15 pt-7 sm:grid-cols-4 sm:gap-6">
          {[
            { num: '01', label: 'Accessories', to: '/accessories' },
            { num: '02', label: 'Motors', to: '/motors' },
            { num: '03', label: 'Wheel Alignment', to: '/alignment' },
            { num: '04', label: 'Nano Ceramic', to: '/nano-ceramic' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center gap-2.5 text-white/85 transition-colors hover:text-white"
            >
              <span className="font-heading text-[11px] font-bold text-gujappa-orange">
                {item.num}
              </span>
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.1em] transition-transform duration-200 group-hover:translate-x-0.5">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
