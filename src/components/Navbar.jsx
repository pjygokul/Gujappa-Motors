import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X, MessageCircle, ArrowRight } from 'lucide-react';
import { Logo } from './Logo';
import { BUSINESS_VERTICALS } from '../data/businesses';
import { buildWhatsAppUrl } from '../data/contact';
import { useWhatsApp } from '../context/WhatsAppContext';
import { useScrollPosition } from '../hooks/useScrollPosition';

const BUSINESS_ROUTES = ['/businesses', '/motors', '/accessories', '/alignment', '/nano-ceramic'];

export function Navbar() {
  const isScrolled = useScrollPosition(16);
  const { pathname } = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileBusinessOpen, setMobileBusinessOpen] = useState(true);
  const { activeBusiness, openWhatsAppPicker } = useWhatsApp();
  const dropdownRef = useRef(null);

  const isBusinessesActive = BUSINESS_ROUTES.includes(pathname);

  useEffect(() => {
    setDropdownOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const navLinkClass = ({ isActive }) =>
    `relative py-2 font-heading text-[12px] font-semibold uppercase tracking-[0.09em] transition-colors duration-200 ${
      isActive ? 'text-gujappa-orange' : 'text-gujappa-navy hover:text-gujappa-orange'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-md transition-all duration-300 ${
        isScrolled
          ? 'border-gujappa-border shadow-nav'
          : 'border-gujappa-border/70'
      }`}
    >
      <div className="container-gujappa flex h-[76px] items-center justify-between gap-4">
        <Link
          to="/"
          className="shrink-0 focus-visible:outline-gujappa-orange"
          aria-label="GUJAPPA Home"
        >
          <Logo variant="light" />
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-6 lg:flex xl:gap-8"
          aria-label="Primary navigation"
        >
          <NavLink to="/" end className={navLinkClass}>
            {({ isActive }) => (
              <>
                Home
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gujappa-orange"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            {({ isActive }) => (
              <>
                About Us
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gujappa-orange"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </>
            )}
          </NavLink>

          {/* Dropdown: Our Businesses */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <Link
              to="/businesses"
              onClick={() => setDropdownOpen(false)}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              className={`relative inline-flex items-center gap-1 py-2 font-heading text-[12px] font-semibold uppercase tracking-[0.09em] transition-colors duration-200 ${
                isBusinessesActive
                  ? 'text-gujappa-orange'
                  : 'text-gujappa-navy hover:text-gujappa-orange'
              }`}
            >
              <span>Our Businesses</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
              {isBusinessesActive && (
                <motion.span
                  layoutId="nav-active-bar"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-gujappa-orange"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
            </Link>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-1/2 top-full w-[340px] -translate-x-1/2 pt-3"
                >
                  <div className="overflow-hidden rounded-lg border border-gujappa-border bg-white shadow-card-hover">
                    <div className="p-2">
                      {BUSINESS_VERTICALS.map((item) => {
                        const active = pathname === item.route;
                        return (
                          <Link
                            key={item.id}
                            to={item.route}
                            className={`group flex items-start justify-between gap-3 rounded-md px-3.5 py-3 transition-colors duration-200 ${
                              active
                                ? 'bg-gujappa-orange-soft text-gujappa-navy'
                                : 'hover:bg-gujappa-silver'
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-heading text-[10px] font-bold text-gujappa-orange">
                                  {item.number}
                                </span>
                                <span className="font-heading text-[12px] font-semibold uppercase tracking-[0.06em] text-gujappa-navy group-hover:text-gujappa-orange">
                                  {item.shortName}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs leading-snug text-gujappa-muted">
                                {item.subtitle}
                              </p>
                            </div>
                            <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-gujappa-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-gujappa-orange" />
                          </Link>
                        );
                      })}
                    </div>
                    <div className="border-t border-gujappa-border bg-gujappa-silver/70 px-4 py-2.5">
                      <Link
                        to="/businesses"
                        className="inline-flex w-full items-center justify-between font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-gujappa-navy transition-colors hover:text-gujappa-orange"
                      >
                        <span>View All Business Verticals</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/virtual-workshop" className={navLinkClass}>
            {({ isActive }) => (
              <>
                Virtual Workshop
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gujappa-orange"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/gallery" className={navLinkClass}>
            {({ isActive }) => (
              <>
                Gallery
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gujappa-orange"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/contact" className={navLinkClass}>
            {({ isActive }) => (
              <>
                Contact Us
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gujappa-orange"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </>
            )}
          </NavLink>
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          {activeBusiness ? (
            <a
              href={buildWhatsAppUrl({ branch: activeBusiness })}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-md bg-gujappa-orange px-4 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition-all duration-200 hover:bg-gujappa-orange-hover hover:shadow-cta lg:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>WhatsApp Enquiry</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={openWhatsAppPicker}
              className="hidden items-center gap-2 rounded-md bg-gujappa-orange px-4 py-2.5 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition-all duration-200 hover:bg-gujappa-orange-hover hover:shadow-cta lg:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>WhatsApp Enquiry</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-gujappa-border text-gujappa-navy transition-colors hover:border-gujappa-orange hover:text-gujappa-orange lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'calc(100vh - 76px)' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-y-auto border-t border-gujappa-border bg-white lg:hidden"
          >
            <div className="container-gujappa flex flex-col gap-1 py-6">
              {[
                { to: '/', label: 'Home', end: true },
                { to: '/about', label: 'About Us' },
              ].map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-3 font-heading text-sm font-semibold uppercase tracking-[0.08em] transition-colors ${
                      isActive
                        ? 'bg-gujappa-orange-soft text-gujappa-orange'
                        : 'text-gujappa-navy hover:bg-gujappa-silver'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              {/* Mobile Businesses Accordion */}
              <div className="my-1 border-y border-gujappa-border/80 py-2">
                <button
                  type="button"
                  onClick={() => setMobileBusinessOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2.5 font-heading text-sm font-semibold uppercase tracking-[0.08em] text-gujappa-navy"
                >
                  <span>Our Businesses</span>
                  <ChevronDown
                    className={`h-4 w-4 text-gujappa-orange transition-transform ${
                      mobileBusinessOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {mobileBusinessOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden pl-4 pr-2"
                    >
                      <Link
                        to="/businesses"
                        className="flex items-center justify-between rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-gujappa-muted hover:text-gujappa-orange"
                      >
                        <span>All Verticals Overview</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {BUSINESS_VERTICALS.map((item) => (
                        <Link
                          key={item.id}
                          to={item.route}
                          className={`flex items-center justify-between rounded-md px-3 py-2.5 font-heading text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
                            pathname === item.route
                              ? 'bg-gujappa-orange-soft text-gujappa-orange'
                              : 'text-gujappa-navy hover:bg-gujappa-silver'
                          }`}
                        >
                          <span>
                            <span className="mr-2 text-gujappa-orange">{item.number}</span>
                            {item.shortName}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-gujappa-muted" />
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {[
                { to: '/virtual-workshop', label: 'Virtual Workshop' },
                { to: '/gallery', label: 'Gallery' },
                { to: '/contact', label: 'Contact Us' },
              ].map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-3 font-heading text-sm font-semibold uppercase tracking-[0.08em] transition-colors ${
                      isActive
                        ? 'bg-gujappa-orange-soft text-gujappa-orange'
                        : 'text-gujappa-navy hover:bg-gujappa-silver'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              <div className="mt-6 border-t border-gujappa-border pt-6">
                {activeBusiness ? (
                  <a
                    href={buildWhatsAppUrl({ branch: activeBusiness })}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full justify-center"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openWhatsAppPicker();
                    }}
                    className="btn-primary w-full justify-center"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Enquiry</span>
                  </button>
                )}
                <p className="mt-3 text-center text-xs text-gujappa-muted">
                  Pudukkottai, Tamil Nadu, India
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
