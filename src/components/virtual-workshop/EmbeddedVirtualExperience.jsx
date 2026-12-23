import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Clapperboard, Map } from 'lucide-react';

/**
 * Reusable embedded 3D Virtual Experience showcase card placed directly
 * inside each of the 4 GUJAPPA division pages so every unit owns its
 * dedicated virtual experience under its section.
 */
export function EmbeddedVirtualExperience({
  facility,
  title,
  description,
  previewImage,
  highlights = [],
}) {
  return (
    <section className="border-y border-gujappa-border bg-[#061D3D] py-16 text-white lg:py-20">
      <div className="container-gujappa">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-xl border border-white/15 shadow-2xl">
              <img
                src={previewImage}
                alt={title}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061D3D]/85 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-[#F58220]/60 bg-[#092D63]/90 px-3.5 py-1.5 font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                <Box className="h-3.5 w-3.5 text-[#F58220]" />
                <span>Interactive 3D Virtual Experience</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="section-eyebrow">
              <span className="inline-block h-[2px] w-7 bg-[#F58220]" />
              <span>Virtual Tour</span>
            </span>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              {description}
            </p>

            {highlights.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {highlights.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 font-heading text-[11px] font-semibold text-slate-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={`/virtual-workshop?facility=${facility}`}
                className="btn-primary"
              >
                <Box className="h-4 w-4" />
                <span>Open 3D Virtual Experience</span>
              </Link>
              <Link
                to={`/virtual-workshop?facility=${facility}&cinematic=1`}
                className="btn-outline-light"
              >
                <Clapperboard className="h-4 w-4 text-[#F58220]" />
                <span>Cinematic Mode</span>
              </Link>
              <Link
                to="/virtual-workshop?facility=master"
                className="btn-outline-light"
              >
                <Map className="h-4 w-4" />
                <span>Master Campus Map</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
