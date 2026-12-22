import React from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { SectionHeading } from '../components/SectionHeading';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BUSINESS_VERTICALS } from '../data/businesses';
import { CONTACT_CONFIG, buildWhatsAppUrl } from '../data/contact';

export function Contact() {
  return (
    <>
      <SEO
        title="Contact Us — GUJAPPA Pudukkottai"
        description="Connect with GUJAPPA in Pudukkottai, Tamil Nadu via WhatsApp for Motors, Accessories, Wheel Alignment and Nano Ceramic enquiries."
        path="/contact"
      />

      {/* Hero */}
      <section className="bg-automotive-grid bg-gujappa-navy py-20 text-white lg:py-24">
        <div className="container-gujappa">
          <div className="max-w-3xl">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>Contact GUJAPPA</span>
            </span>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.1] sm:text-5xl">
              Connect Directly on WhatsApp.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              No long forms or waiting queues. Message the exact GUJAPPA division you
              need in Pudukkottai and share your vehicle requirement directly.
            </p>
            <div className="mt-8">
              <WhatsAppButton label="Start WhatsApp Conversation" size="lg" showArrow />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Details + Vertical Quick Enquiries */}
      <section className="py-20 lg:py-24">
        <div className="container-gujappa">
          {!CONTACT_CONFIG.isWhatsAppConfigured && (
            <div className="mb-10 flex items-start gap-3 rounded-lg border border-gujappa-orange/30 bg-gujappa-orange-soft p-4 text-sm text-gujappa-navy">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-gujappa-orange" />
              <div>
                <strong className="font-heading text-xs uppercase tracking-[0.1em]">
                  Placeholder Configuration Notice:
                </strong>{' '}
                Phone number, WhatsApp ID (<code>{CONTACT_CONFIG.whatsappNumberPlaceholder}</code>),
                street address and hours are currently placeholders in{' '}
                <code>src/data/contact.js</code>. Update that single file before going live.
              </div>
            </div>
          )}

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Contact Info Card */}
            <motion.div
              initial={{ y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.055 }}
              transition={{ duration: 0.5 }}
              className="rounded-lg border border-gujappa-border bg-white p-8 shadow-card lg:col-span-5"
            >
              <span className="section-eyebrow">
                <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
                <span>Business Details</span>
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold text-gujappa-navy">
                GUJAPPA — Pudukkottai
              </h2>

              <ul className="mt-7 space-y-5 text-sm text-gujappa-text">
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gujappa-navy-soft text-gujappa-navy">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-gujappa-navy">
                      Location
                    </p>
                    <p className="mt-1 leading-relaxed text-gujappa-muted">
                      {CONTACT_CONFIG.addressLine1}
                      <br />
                      {CONTACT_CONFIG.addressLine2}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gujappa-navy-soft text-gujappa-navy">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-gujappa-navy">
                      Phone / WhatsApp
                    </p>
                    <p className="mt-1 text-gujappa-muted">{CONTACT_CONFIG.phoneDisplay}</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gujappa-navy-soft text-gujappa-navy">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-gujappa-navy">
                      Email
                    </p>
                    <p className="mt-1 text-gujappa-muted">{CONTACT_CONFIG.emailDisplay}</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gujappa-navy-soft text-gujappa-navy">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-gujappa-navy">
                      Working Hours
                    </p>
                    <p className="mt-1 text-gujappa-muted">{CONTACT_CONFIG.businessHours}</p>
                  </div>
                </li>
              </ul>

              <div className="mt-8 border-t border-gujappa-border pt-6">
                <a
                  href={CONTACT_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-navy w-full justify-center"
                >
                  <span>View Pudukkottai on Google Maps</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </motion.div>

            {/* Branch-Specific WhatsApp Enquiries */}
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Direct Division Routing"
                title="Enquire With a Specific Vertical"
                description="Select any division below to open WhatsApp with a pre-filled enquiry message."
              />

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {BUSINESS_VERTICALS.map((business, idx) => (
                  <motion.div
                    key={business.id}
                    initial={{ y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.055 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                    className="flex flex-col justify-between rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-6 transition-all duration-300 hover:border-gujappa-orange/50 hover:bg-white hover:shadow-card"
                  >
                    <div>
                      <span className="font-heading text-[11px] font-bold text-gujappa-orange">
                        {business.number}
                      </span>
                      <h3 className="mt-1 font-heading text-lg font-bold text-gujappa-navy">
                        {business.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-gujappa-muted">
                        {business.subtitle}
                      </p>
                    </div>
                    <a
                      href={buildWhatsAppUrl({ branch: business.name })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center justify-center gap-2 rounded-md bg-gujappa-navy px-4 py-3 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-white transition-colors hover:bg-gujappa-orange"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp {business.shortName}</span>
                    </a>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
