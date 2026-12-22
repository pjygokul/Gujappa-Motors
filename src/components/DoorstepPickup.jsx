import React from 'react';
import { CarFront, Clock, MapPin } from 'lucide-react';
import { DOORSTEP_PICKUP_CONFIG } from '../data/history';
import { WhatsAppButton } from './WhatsAppButton';

export function DoorstepPickup({ branch = 'GUJAPPA MOTORS' }) {
  if (!DOORSTEP_PICKUP_CONFIG.enabled) return null;

  return (
    <section className="border-y border-gujappa-border bg-white py-16 lg:py-20">
      <div className="container-gujappa">
        <div className="overflow-hidden rounded-xl border border-gujappa-border bg-gujappa-silver/60 shadow-card lg:grid lg:grid-cols-12">
          <div className="bg-gujappa-navy p-8 text-white lg:col-span-7 lg:p-12">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-gujappa-orange" />
              <span>Doorstep Pickup &amp; Drop</span>
            </span>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight sm:text-4xl">
              {DOORSTEP_PICKUP_CONFIG.heading}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              {DOORSTEP_PICKUP_CONFIG.description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <WhatsAppButton
                branch={branch}
                service="Doorstep Pickup & Drop Availability"
                label="Check Pickup Availability"
                size="md"
              />
            </div>
            <p className="mt-5 text-[11px] text-slate-400">
              * {DOORSTEP_PICKUP_CONFIG.note}
            </p>
          </div>

          <div className="flex flex-col justify-center gap-5 p-8 lg:col-span-5 lg:p-10">
            {[
              {
                icon: MapPin,
                title: 'Applicable Service Distance',
                desc: 'Confirm pickup eligibility for your location in or around Pudukkottai via WhatsApp.',
              },
              {
                icon: Clock,
                title: 'Scheduled Coordination',
                desc: 'Pickup and return timings are coordinated directly with our service team.',
              },
              {
                icon: CarFront,
                title: 'Service & Repair Convenience',
                desc: 'Designed to simplify vehicle handover for scheduled maintenance and repairs.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-gujappa-orange shadow-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-gujappa-navy">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-gujappa-muted">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
