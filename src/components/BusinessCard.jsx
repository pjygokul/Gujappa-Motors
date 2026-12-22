import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function BusinessCard({ business, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 1, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-gujappa-border bg-white shadow-card transition-all duration-300 ease-editorial hover:-translate-y-1.5 hover:border-gujappa-navy/20 hover:shadow-card-hover"
    >
      <Link to={business.route} className="relative block aspect-[4/3] overflow-hidden bg-gujappa-silver">
        <img
          src={business.cardImage}
          alt={business.imageAlt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gujappa-navy-deep/65 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-60"
          aria-hidden="true"
        />
        <span className="absolute left-4 top-4 rounded bg-white/95 px-2.5 py-1 font-heading text-[11px] font-bold tracking-[0.14em] text-gujappa-navy shadow-sm">
          {business.number}
        </span>
        {business.experience && (
          <span className="absolute bottom-3.5 right-3.5 rounded bg-gujappa-orange px-2.5 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.1em] text-white shadow-sm">
            {business.experience}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-gujappa-orange">
          {business.accentLabel}
        </span>
        <h3 className="mt-2 font-heading text-lg font-bold tracking-[-0.015em] text-gujappa-navy transition-colors group-hover:text-gujappa-orange sm:text-[1.22rem]">
          {business.id === 'motors' && business.logo && (
            <div className="mb-3 inline-flex rounded bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-gujappa-border">
              <img
                src={business.logo}
                alt="GUJAPPA MOTORS — Official Logo"
                className="h-9 w-auto object-contain"
              />
            </div>
          )}
          <Link to={business.route}>{business.name}</Link>
        </h3>
        <p className="mt-2 font-heading text-xs font-semibold uppercase tracking-[0.06em] text-gujappa-navy/75">
          {business.tagline}
        </p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-gujappa-muted">
          {business.cardDescription}
        </p>

        <div className="mt-6 border-t border-gujappa-border pt-4">
          <Link
            to={business.route}
            className="inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-gujappa-navy transition-colors group-hover:text-gujappa-orange"
          >
            <span>Explore More</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
