import React from 'react';
import { motion } from 'framer-motion';
import {
  Wrench,
  Cog,
  CalendarCheck,
  Zap,
  Wind,
  ShieldCheck,
  Cpu,
  CarFront,
  PackageCheck,
  Armchair,
  Car,
  MonitorSmartphone,
  Volume2,
  Lightbulb,
  Layers,
  Grid,
  Briefcase,
  Crosshair,
  CircleDot,
  Compass,
  ScanLine,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Droplets,
  Shield,
  Umbrella,
  Award,
  MessageCircle,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/contact';

const ICON_MAP = {
  Wrench,
  Cog,
  CalendarCheck,
  Zap,
  Wind,
  ShieldCheck,
  Cpu,
  CarFront,
  PackageCheck,
  Armchair,
  Car,
  MonitorSmartphone,
  Volume2,
  Lightbulb,
  Layers,
  Grid,
  Briefcase,
  Crosshair,
  CircleDot,
  Compass,
  ScanLine,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Droplets,
  Shield,
  Umbrella,
  Award,
};

export function ServiceCard({ service, branchName, index = 0 }) {
  const Icon = ICON_MAP[service.iconName] || Wrench;

  return (
    <motion.div
      initial={{ opacity: 1, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.48, delay: (index % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col rounded-lg border border-gujappa-border bg-white p-6 shadow-sm transition-all duration-300 ease-editorial hover:-translate-y-1 hover:border-gujappa-orange/45 hover:shadow-card sm:p-7"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gujappa-navy-soft text-gujappa-navy transition-colors duration-300 group-hover:bg-gujappa-orange group-hover:text-white">
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>

      <h3 className="mt-5 font-heading text-lg font-semibold leading-snug text-gujappa-navy">
        {service.title}
      </h3>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-gujappa-muted">
        {service.description}
      </p>

      {branchName && (
        <div className="mt-6 border-t border-gujappa-border pt-4">
          <a
            href={buildWhatsAppUrl({ branch: branchName, service: service.title })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-gujappa-navy transition-colors hover:text-gujappa-orange"
          >
            <MessageCircle className="h-3.5 w-3.5 text-gujappa-orange" />
            <span>Enquire on WhatsApp</span>
          </a>
        </div>
      )}
    </motion.div>
  );
}
