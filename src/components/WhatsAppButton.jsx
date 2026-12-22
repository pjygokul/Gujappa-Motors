import React from 'react';
import { MessageCircle, ArrowUpRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/contact';

export function WhatsAppButton({
  branch = '',
  service = '',
  customMessage = '',
  label = 'WhatsApp Enquiry',
  variant = 'primary',
  size = 'md',
  showArrow = false,
  className = '',
}) {
  const href = buildWhatsAppUrl({ branch, service, customMessage });

  const sizeClasses = {
    sm: 'px-4 py-2.5 text-[11px]',
    md: 'px-6 py-3.5 text-xs',
    lg: 'px-7 py-4 text-xs sm:text-[13px]',
  };

  const variantClasses = {
    primary: 'bg-gujappa-orange text-white shadow-cta hover:bg-gujappa-orange-hover',
    navy: 'bg-gujappa-navy text-white hover:bg-gujappa-navy-deep',
    outline:
      'border border-gujappa-navy/20 bg-white text-gujappa-navy hover:border-gujappa-orange hover:bg-gujappa-orange-soft',
    outlineLight:
      'border border-white/35 bg-white/10 text-white backdrop-blur-sm hover:border-white hover:bg-white hover:text-gujappa-navy',
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-md font-heading font-semibold uppercase tracking-[0.11em] transition-all duration-300 ease-editorial hover:-translate-y-0.5 active:translate-y-0 ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.2} />
      <span>{label}</span>
      {showArrow && <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />}
    </a>
  );
}

export function FloatingWhatsApp() {
  const href = buildWhatsAppUrl({
    customMessage: 'Hello Gujappa, I would like to enquire about your automotive services in Pudukkottai.',
  });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact GUJAPPA on WhatsApp"
      className="whatsapp-pulse group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-gujappa-orange px-4 py-3.5 text-white shadow-cta transition-all duration-300 ease-editorial hover:-translate-y-1 hover:bg-gujappa-orange-hover sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="h-5 w-5 shrink-0" strokeWidth={2.2} />
      <span className="hidden font-heading text-[11px] font-semibold uppercase tracking-[0.12em] sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
