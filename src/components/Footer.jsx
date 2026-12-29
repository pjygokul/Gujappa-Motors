import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, MessageCircle, ArrowUpRight } from 'lucide-react';
import { Logo } from './Logo';
import { BUSINESS_VERTICALS } from '../data/businesses';
import { CONTACT_CONFIG, BRANCH_CONTACTS, buildWhatsAppUrl } from '../data/contact';
import { useWhatsApp } from '../context/WhatsAppContext';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { activeBusiness, openWhatsAppPicker } = useWhatsApp();

  return (
    <footer className="bg-automotive-grid relative bg-gujappa-navy text-white">
      <div className="h-1 w-full bg-gujappa-orange" aria-hidden="true" />

      <div className="container-gujappa py-16 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" aria-label="GUJAPPA Home" className="inline-block">
              <Logo variant="dark" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-300">
              GUJAPPA brings together four specialised automotive verticals in
              Pudukkottai, Tamil Nadu — delivering structured care, customisation,
              alignment precision and paint protection under one unified brand.
            </p>

            {activeBusiness ? (
              <a
                href={buildWhatsAppUrl({ branch: activeBusiness })}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-gujappa-orange px-5 py-3 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-white transition-all duration-200 hover:bg-gujappa-orange-hover"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={openWhatsAppPicker}
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-gujappa-orange px-5 py-3 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-white transition-all duration-200 hover:bg-gujappa-orange-hover"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </button>
            )}
          </div>

          {/* Our Businesses */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-gujappa-orange">
              Our Businesses
            </h3>
            <ul className="mt-5 space-y-3">
              {BUSINESS_VERTICALS.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.route}
                    className="group inline-flex items-center gap-2 text-sm text-slate-200 transition-colors hover:text-gujappa-orange"
                  >
                    <span className="font-heading text-[10px] font-bold text-gujappa-orange/80">
                      {item.number}
                    </span>
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/businesses"
                  className="inline-flex items-center gap-1 pt-1 text-xs font-semibold uppercase tracking-[0.1em] text-slate-300 transition-colors hover:text-white"
                >
                  <span>Explore All Verticals</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-gujappa-orange">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-200">
              <li>
                <Link to="/" className="transition-colors hover:text-gujappa-orange">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-gujappa-orange">
                  About GUJAPPA
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="transition-colors hover:text-gujappa-orange">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-gujappa-orange">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Location */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-gujappa-orange">
              Location & Contact
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gujappa-orange" />
                <span>
                  {CONTACT_CONFIG.addressLine1}
                  <br />
                  {CONTACT_CONFIG.addressLine2}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gujappa-orange" />
                <div className="space-y-2 text-xs">
                  {BRANCH_CONTACTS.map((group) => (
                    <div key={group.id}>
                      <span className="block font-heading font-semibold text-white">
                        {group.label}
                      </span>
                      <div className="flex flex-wrap gap-x-2.5 gap-y-0.5">
                        {group.phones.map((phone) => (
                          <a
                            key={phone.raw}
                            href={`tel:+${phone.raw}`}
                            className="text-slate-300 transition-colors hover:text-gujappa-orange"
                          >
                            {phone.display}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gujappa-orange" />
                <div className="space-y-0.5 text-xs">
                  <p>{CONTACT_CONFIG.hoursMonSat}</p>
                  <p>{CONTACT_CONFIG.hoursSunday}</p>
                  <p className="font-semibold text-gujappa-orange">
                    {CONTACT_CONFIG.hoursMotorsSunday}
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Social links + Copyright bar */}
        <div className="mt-14 flex flex-col gap-5 border-t border-white/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400">
            &copy; {currentYear} {CONTACT_CONFIG.brandName}. All rights reserved.{' '}
            <span className="text-slate-500">· {CONTACT_CONFIG.locationFull}</span>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/login"
              className="rounded border border-gujappa-orange/50 bg-gujappa-orange/10 px-3 py-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-gujappa-orange transition-colors hover:bg-gujappa-orange hover:text-white"
            >
              Customer Portal
            </Link>
            <Link
              to="/admin/login"
              className="rounded border border-white/20 px-3 py-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-200 transition-colors hover:border-gujappa-orange hover:text-gujappa-orange"
            >
              Admin Login
            </Link>
            {CONTACT_CONFIG.socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.href}
                onClick={(e) => {
                  if (social.href === '#') e.preventDefault();
                }}
                aria-label={social.label}
                className="rounded border border-white/15 px-3 py-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300 transition-colors hover:border-gujappa-orange hover:text-gujappa-orange"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
