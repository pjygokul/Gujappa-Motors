import React from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { SectionHeading } from '../components/SectionHeading';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { BUSINESS_VERTICALS } from '../data/businesses';
import {
  CONTACT_CONFIG,
  BRANCH_CONTACTS,
  getBranchContact,
  buildWhatsAppUrl,
} from '../data/contact';

export function Contact() {
  return (
    <>
      <SEO
        title="Contact Us — GUJAPPA Pudukkottai"
        description="Call or WhatsApp GUJAPPA in Pudukkottai, Tamil Nadu. Mon–Sat 9 AM to 7 PM, Sun 9 AM to 2 PM (except GUJAPPA MOTORS). Direct numbers for Motors, Accessories, Wheel Alignment and Nano Ceramic."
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
              Connect Directly With Each Division.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              Call or message the exact GUJAPPA division you need near Ram Theatre Bus
              Stop, Pudukkottai – Madurai Road.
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

              <ul className="mt-7 space-y-6 text-sm text-gujappa-text">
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
                  <div className="w-full">
                    <p className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-gujappa-navy">
                      Direct Numbers
                    </p>
                    <div className="mt-2.5 space-y-3">
                      {BRANCH_CONTACTS.map((group) => (
                        <div key={group.id} className="border-l-2 border-gujappa-orange pl-3">
                          <p className="font-heading text-[11px] font-bold text-gujappa-navy">
                            {group.label}
                          </p>
                          <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                            {group.phones.map((phone) => (
                              <a
                                key={phone.raw}
                                href={`tel:+${phone.raw}`}
                                className="font-medium text-gujappa-muted transition-colors hover:text-gujappa-orange"
                              >
                                {phone.display}
                              </a>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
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
                    <div className="mt-1.5 space-y-1 text-gujappa-muted">
                      <p>
                        <strong className="font-semibold text-gujappa-navy">
                          Monday – Saturday:
                        </strong>{' '}
                        9:00 AM – 7:00 PM (All Businesses)
                      </p>
                      <p>
                        <strong className="font-semibold text-gujappa-navy">Sunday:</strong>{' '}
                        9:00 AM – 2:00 PM
                      </p>
                      <p className="text-xs font-semibold text-gujappa-orange">
                        GUJAPPA MOTORS is closed on Sunday.
                      </p>
                    </div>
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
                description="Select any division below to call or open WhatsApp directly with that unit's team."
              />

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {BUSINESS_VERTICALS.map((business, idx) => {
                  const branchContact = getBranchContact(business.name);
                  return (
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
                        <p className="mt-1.5 text-xs leading-relaxed text-gujappa-muted">
                          {business.subtitle}
                        </p>

                        <div className="mt-4 space-y-1 border-t border-gujappa-border pt-3 text-xs">
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-semibold text-gujappa-navy">
                            {branchContact.phones.map((phone) => (
                              <a
                                key={phone.raw}
                                href={`tel:+${phone.raw}`}
                                className="hover:text-gujappa-orange"
                              >
                                {phone.display}
                              </a>
                            ))}
                          </div>
                          <p className="text-[11px] text-gujappa-muted">
                            Mon–Sat: {branchContact.hoursMonSat} · Sun:{' '}
                            <span
                              className={
                                branchContact.hoursSunday === 'Closed'
                                  ? 'font-semibold text-gujappa-orange'
                                  : ''
                              }
                            >
                              {branchContact.hoursSunday}
                            </span>
                          </p>
                        </div>
                      </div>

                      <a
                        href={buildWhatsAppUrl({ branch: business.name })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-gujappa-navy px-4 py-3 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-white transition-colors hover:bg-gujappa-orange"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp {business.shortName}</span>
                      </a>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
