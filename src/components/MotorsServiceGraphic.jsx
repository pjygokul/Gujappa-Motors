import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const BLUEPRINT_BG = (
  <>
    <defs>
      <radialGradient id="gjp-vignette" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stopColor="#0E3B75" />
        <stop offset="100%" stopColor="#051733" />
      </radialGradient>
      <pattern id="gjp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path
          d="M 24 0 L 0 0 0 24"
          fill="none"
          stroke="#93C5FD"
          strokeOpacity="0.09"
          strokeWidth="0.7"
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#gjp-vignette)" />
    <rect width="100%" height="100%" fill="url(#gjp-grid)" />
  </>
);

/** Reusable minimalist sedan side profile path (centered around x=200, ground at y=148) */
function CarSideOutline({ stroke = '#E2E8F0', fill = 'rgba(15,43,89,0.55)', strokeWidth = 2 }) {
  return (
    <g>
      <path
        d="M -92 0 L -90 -16 Q -84 -24 -64 -26 L -34 -46 Q -22 -52 6 -52 L 38 -52 Q 52 -52 68 -26 L 94 -22 Q 102 -18 102 -6 L 100 0 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Windows */}
      <path
        d="M -30 -28 L -14 -44 Q -8 -47 4 -47 L 4 -28 Z M 10 -47 L 36 -47 Q 45 -47 56 -28 L 10 -28 Z"
        fill="rgba(186,230,253,0.16)"
        stroke="#93C5FD"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Door line */}
      <line x1="7" y1="-28" x2="7" y2="-4" stroke="#93C5FD" strokeOpacity="0.4" strokeWidth="1" />
      {/* Headlight & Tail lamp accent */}
      <line x1="95" y1="-16" x2="101" y2="-13" stroke="#F47700" strokeWidth="3" strokeLinecap="round" />
      <line x1="-91" y1="-14" x2="-84" y2="-14" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
      {/* Wheels */}
      {[-56, 58].map((wx) => (
        <g key={wx} transform={`translate(${wx}, 0)`}>
          <circle r="15.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          >
            <circle r="9" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="-8" y1="0" x2="8" y2="0" stroke="#94A3B8" strokeWidth="1.1" />
            <line x1="0" y1="-8" x2="0" y2="8" stroke="#94A3B8" strokeWidth="1.1" />
          </motion.g>
          <circle r="2.8" fill="#F47700" />
        </g>
      ))}
    </g>
  );
}

/** A — Paid Service: Vehicle smoothly rising on a two-post hydraulic lift with inspection nodes */
function PaidServiceGraphic() {
  return (
    <svg viewBox="0 0 400 250" className="h-full w-full" aria-hidden="true">
      {BLUEPRINT_BG}

      {/* Floor datum */}
      <line x1="36" y1="208" x2="364" y2="208" stroke="#CBD5E1" strokeOpacity="0.4" strokeWidth="1.5" />

      {/* Top right precision rotating gear */}
      <motion.g
        transform="translate(342, 46)"
        animate={{ rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      >
        <circle r="18" fill="none" stroke="#F47700" strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="6 4" />
        <circle r="10" fill="none" stroke="#93C5FD" strokeOpacity="0.6" strokeWidth="1.5" />
        <circle r="3" fill="#F47700" />
      </motion.g>

      {/* Two-post hydraulic lift columns */}
      {[106, 294].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="54" width="12" height="154" rx="2" fill="#0F2A52" stroke="#93C5FD" strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x={x - 10} y="202" width="20" height="6" rx="1" fill="#F47700" />
        </g>
      ))}

      {/* Lift platform + car gently rising & lowering */}
      <motion.g
        animate={{ y: [0, -28, -28, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', times: [0, 0.4, 0.72, 1] }}
      >
        {/* Lift crossbar */}
        <rect x="94" y="162" width="212" height="7" rx="2" fill="#F47700" />
        <rect x="114" y="156" width="172" height="5" rx="1" fill="#CBD5E1" />

        {/* Car centered on platform */}
        <g transform="translate(200, 145)">
          <CarSideOutline />

          {/* Sequential maintenance checkpoint pulses */}
          {[
            { cx: 66, cy: -22, delay: 0.4 },
            { cx: -56, cy: 0, delay: 1.4 },
            { cx: 58, cy: 0, delay: 2.4 },
            { cx: -12, cy: -36, delay: 3.2 },
          ].map((pt, idx) => (
            <g key={idx} transform={`translate(${pt.cx}, ${pt.cy})`}>
              <motion.circle
                r="6"
                fill="none"
                stroke="#F47700"
                strokeWidth="2"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.5, 1.9], opacity: [0.95, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: pt.delay, ease: 'easeOut' }}
              />
              <circle r="3" fill="#F47700" />
            </g>
          ))}
        </g>
      </motion.g>

      {/* Bottom status telemetry pills */}
      <g transform="translate(42, 224)">
        <circle cx="4" cy="0" r="3" fill="#22C55E" />
        <text x="13" y="3.5" fill="#E2E8F0" fontSize="9.5" fontWeight="600" letterSpacing="1.2">
          PERIODIC SERVICE · OIL · FILTER · 40-PT CHECK
        </text>
      </g>
    </svg>
  );
}

/** B — Running Repairs: Meshing gears + engine diagnostics + live oscilloscope waveform */
function RunningRepairsGraphic() {
  return (
    <svg viewBox="0 0 400 250" className="h-full w-full" aria-hidden="true">
      {BLUEPRINT_BG}

      {/* Faint diagonal engineering line */}
      <line x1="20" y1="158" x2="380" y2="158" stroke="#93C5FD" strokeOpacity="0.22" strokeWidth="1" />

      {/* Large primary gear */}
      <g transform="translate(132, 92)">
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
        >
          <circle r="44" fill="rgba(9,45,99,0.7)" stroke="#93C5FD" strokeOpacity="0.7" strokeWidth="2.5" />
          <circle r="50" fill="none" stroke="#F47700" strokeWidth="7" strokeDasharray="11 10.2" />
          <circle r="22" fill="#061D3D" stroke="#CBD5E1" strokeWidth="2" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-22"
              x2="0"
              y2="-43"
              stroke="#93C5FD"
              strokeOpacity="0.55"
              strokeWidth="2.2"
              transform={`rotate(${deg})`}
            />
          ))}
        </motion.g>
        <circle r="8" fill="#F47700" />
      </g>

      {/* Secondary meshing gear */}
      <g transform="translate(216, 110)">
        <motion.g
          animate={{ rotate: -360 }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
        >
          <circle r="27" fill="rgba(9,45,99,0.75)" stroke="#CBD5E1" strokeWidth="2" />
          <circle r="32" fill="none" stroke="#93C5FD" strokeWidth="6" strokeDasharray="9 7.8" />
          <circle r="11" fill="#061D3D" stroke="#F47700" strokeWidth="2" />
        </motion.g>
        <circle r="4.5" fill="#F47700" />
      </g>

      {/* Diagnostic readout card (right side) */}
      <g transform="translate(268, 42)">
        <rect width="102" height="92" rx="6" fill="rgba(6,29,61,0.88)" stroke="#93C5FD" strokeOpacity="0.35" strokeWidth="1.2" />
        <text x="12" y="20" fill="#F47700" fontSize="8" fontWeight="700" letterSpacing="1.3">
          DIAGNOSTICS
        </text>
        {[
          { y: 38, w: 68, label: 'ENGINE' },
          { y: 56, w: 54, label: 'AC SYS' },
          { y: 74, w: 74, label: 'BRAKES' },
        ].map((bar, idx) => (
          <g key={bar.label}>
            <text x="12" y={bar.y - 3} fill="#CBD5E1" fontSize="7.2" letterSpacing="0.8">
              {bar.label}
            </text>
            <rect x="12" y={bar.y} width="78" height="5" rx="2.5" fill="rgba(148,163,184,0.22)" />
            <motion.rect
              x="12"
              y={bar.y}
              height="5"
              rx="2.5"
              fill={idx === 1 ? '#38BDF8' : '#F47700'}
              animate={{ width: [24, bar.w, 42, bar.w] }}
              transition={{ duration: 3.4, repeat: Infinity, delay: idx * 0.4, ease: 'easeInOut' }}
            />
          </g>
        ))}
      </g>

      {/* Live scrolling diagnostic waveform along bottom */}
      <g clipPath="url(#wave-clip)">
        <defs>
          <clipPath id="wave-clip">
            <rect x="28" y="166" width="344" height="50" rx="4" />
          </clipPath>
        </defs>
        <rect x="28" y="166" width="344" height="50" rx="4" fill="rgba(5,23,51,0.75)" stroke="#93C5FD" strokeOpacity="0.22" />
        <motion.path
          d="M -60 192 L 20 192 L 32 192 L 42 174 L 54 208 L 66 184 L 78 192 L 150 192 L 162 192 L 172 174 L 184 208 L 196 184 L 208 192 L 280 192 L 292 192 L 302 174 L 314 208 L 326 184 L 338 192 L 410 192 L 422 192 L 432 174 L 444 208 L 456 184 L 468 192"
          fill="none"
          stroke="#F47700"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ x: [0, -130] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
        />
      </g>

      <text x="32" y="232" fill="#E2E8F0" fontSize="9.5" fontWeight="600" letterSpacing="1.2">
        ENGINE · TRANSMISSION · AC · ELECTRICAL · BRAKES
      </text>
    </svg>
  );
}

/** C — Accident Repairs: Blueprint car with sweeping laser damage scan & alignment targets */
function AccidentRepairsGraphic() {
  return (
    <svg viewBox="0 0 400 250" className="h-full w-full" aria-hidden="true">
      {BLUEPRINT_BG}

      {/* Dimension callout frame */}
      <line x1="68" y1="62" x2="332" y2="62" stroke="#93C5FD" strokeOpacity="0.35" strokeDasharray="3 3" />
      <line x1="68" y1="54" x2="68" y2="70" stroke="#F47700" strokeWidth="1.5" />
      <line x1="332" y1="54" x2="332" y2="70" stroke="#F47700" strokeWidth="1.5" />
      <text x="200" y="54" textAnchor="middle" fill="#93C5FD" fontSize="8.2" fontWeight="600" letterSpacing="1.5">
        CHASSIS &amp; BODYLINE SCAN
      </text>

      {/* Road baseline */}
      <line x1="40" y1="186" x2="360" y2="186" stroke="#CBD5E1" strokeOpacity="0.4" strokeWidth="1.5" />

      {/* Wireframe Vehicle */}
      <g transform="translate(200, 170)">
        <CarSideOutline stroke="#93C5FD" fill="rgba(9,45,99,0.42)" strokeWidth={1.8} />

        {/* Alignment inspection targets */}
        {[
          { x: 86, y: -18, delay: 0.9 },
          { x: 30, y: -26, delay: 1.7 },
          { x: -72, y: -20, delay: 2.6 },
        ].map((target, idx) => (
          <g key={idx} transform={`translate(${target.x}, ${target.y})`}>
            <motion.circle
              r="11"
              fill="none"
              stroke="#F47700"
              strokeWidth="1.8"
              animate={{ scale: [0.65, 1.35, 0.65], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: target.delay, ease: 'easeInOut' }}
            />
            <line x1="-15" y1="0" x2="15" y2="0" stroke="#F47700" strokeOpacity="0.7" strokeWidth="1" />
            <line x1="0" y1="-15" x2="0" y2="15" stroke="#F47700" strokeOpacity="0.7" strokeWidth="1" />
            <circle r="3" fill="#22C55E" />
          </g>
        ))}
      </g>

      {/* Sweeping vertical orange laser scan bar */}
      <motion.g
        animate={{ x: [70, 326, 70] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id="scan-glow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F47700" stopOpacity="0" />
            <stop offset="50%" stopColor="#F47700" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F47700" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="-24" y="68" width="48" height="122" fill="url(#scan-glow)" />
        <line x1="0" y1="68" x2="0" y2="190" stroke="#F47700" strokeWidth="2.2" />
      </motion.g>

      <text x="40" y="218" fill="#E2E8F0" fontSize="9.5" fontWeight="600" letterSpacing="1.2">
        ASSESSMENT · BODY REPAIR · INSURANCE SUPPORT
      </text>
    </svg>
  );
}

const PAINT_STEPS = [
  'Denting & Alignment',
  'Tin Work & Bodywork',
  'Primer & Prep',
  'Painting & Clearcoat',
];

/** D — Tin Work & Painting Spotlight: Enclosed paint booth + animated HVLP spray gantry & progressive glossy finish */
function TinWorkPaintingGraphic() {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % PAINT_STEPS.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-gujappa-border bg-[#061D3D] shadow-card">
      <div className="relative aspect-[16/10] w-full">
        <svg viewBox="0 0 600 375" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="booth-bg" cx="50%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#123E78" />
              <stop offset="100%" stopColor="#051630" />
            </radialGradient>
            <linearGradient id="spray-mist" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F47700" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#FB923C" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="gloss-car" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F47700" />
              <stop offset="52%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#092D63" />
            </linearGradient>
            <clipPath id="paint-reveal">
              <motion.rect
                x="110"
                y="130"
                height="160"
                animate={{ width: [0, 380, 380, 0] }}
                transition={{
                  duration: 7.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  times: [0, 0.56, 0.88, 1],
                }}
              />
            </clipPath>
          </defs>

          <rect width="600" height="375" fill="url(#booth-bg)" />

          {/* Enclosed paint booth architectural framing */}
          <rect x="34" y="28" width="532" height="278" rx="8" fill="rgba(5,22,48,0.4)" stroke="#93C5FD" strokeOpacity="0.28" strokeWidth="1.5" />

          {/* Overhead booth LED light panels */}
          {[96, 206, 316, 426].map((lx, idx) => (
            <motion.rect
              key={lx}
              x={lx}
              y="38"
              width="78"
              height="8"
              rx="4"
              fill="#E0F2FE"
              animate={{ opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2.8, repeat: Infinity, delay: idx * 0.25 }}
            />
          ))}

          {/* Gentle downdraft airflow streaks */}
          {[115, 195, 275, 355, 435, 505].map((ax, idx) => (
            <motion.line
              key={ax}
              x1={ax}
              x2={ax}
              y1="56"
              y2="88"
              stroke="#BAE6FD"
              strokeOpacity="0.22"
              strokeWidth="1.4"
              strokeLinecap="round"
              animate={{ y: [0, 140], opacity: [0, 0.35, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: idx * 0.32, ease: 'linear' }}
            />
          ))}

          {/* Overhead gantry rail */}
          <rect x="82" y="76" width="436" height="6" rx="3" fill="#334155" />
          <line x1="82" y1="79" x2="518" y2="79" stroke="#F47700" strokeOpacity="0.7" strokeWidth="1.5" />

          {/* Booth floor & orange safety border */}
          <line x1="58" y1="278" x2="542" y2="278" stroke="#CBD5E1" strokeOpacity="0.55" strokeWidth="2" />
          <line x1="78" y1="286" x2="522" y2="286" stroke="#F47700" strokeOpacity="0.65" strokeWidth="2" strokeDasharray="10 8" />

          {/* BASE VEHICLE (Primer / Bare Metal Blueprint) */}
          <g transform="translate(300, 250) scale(1.75)">
            <CarSideOutline stroke="#93C5FD" fill="rgba(148,163,184,0.22)" strokeWidth={1.6} />
          </g>

          {/* PAINTED GLOSSY VEHICLE (Revealed progressively behind spray gun!) */}
          <g clipPath="url(#paint-reveal)">
            <g transform="translate(300, 250) scale(1.75)">
              <CarSideOutline stroke="#FFFFFF" fill="url(#gloss-car)" strokeWidth={1.6} />
            </g>
            {/* Moving clearcoat specular sheen */}
            <motion.rect
              y="150"
              width="36"
              height="118"
              fill="rgba(255,255,255,0.22)"
              transform="skewX(-22)"
              animate={{ x: [80, 620] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>

          {/* Animated overhead HVLP Paint Spray Gantry */}
          <motion.g
            animate={{ x: [125, 475, 475, 125] }}
            transition={{
              duration: 7.2,
              repeat: Infinity,
              ease: 'easeInOut',
              times: [0, 0.56, 0.88, 1],
            }}
          >
            {/* Gantry carriage */}
            <rect x="-14" y="70" width="28" height="18" rx="3" fill="#092D63" stroke="#F47700" strokeWidth="1.6" />
            <rect x="-3" y="88" width="6" height="44" rx="2" fill="#CBD5E1" />
            <polygon points="-8,132 8,132 5,146 -5,146" fill="#F47700" />

            {/* Soft animated paint mist cone */}
            <motion.polygon
              points="-4,146 4,146 54,242 -54,242"
              fill="url(#spray-mist)"
              animate={{ opacity: [0.85, 0.55, 0.1, 0.08] }}
              transition={{
                duration: 7.2,
                repeat: Infinity,
                ease: 'easeInOut',
                times: [0, 0.54, 0.65, 1],
              }}
            />
          </motion.g>

          {/* Top-left studio badge */}
          <g transform="translate(52, 56)">
            <circle cx="0" cy="0" r="4" fill="#F47700" />
            <text x="12" y="4" fill="#E2E8F0" fontSize="11" fontWeight="700" letterSpacing="2">
              ENCLOSED PAINT BOOTH
            </text>
          </g>
        </svg>

        {/* Bottom 4-Stage Process Strip */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-white/10 bg-[#051630]/92 px-4 py-3 backdrop-blur-sm">
          {PAINT_STEPS.map((label, idx) => {
            const active = idx === stepIdx;
            return (
              <div key={label} className="flex flex-1 flex-col items-center text-center">
                <span
                  className={`h-1 w-full rounded-full transition-colors duration-300 ${
                    active ? 'bg-gujappa-orange' : 'bg-white/15'
                  }`}
                />
                <span
                  className={`mt-1.5 font-heading text-[9px] font-semibold uppercase tracking-[0.08em] transition-colors sm:text-[10px] ${
                    active ? 'text-white' : 'text-slate-400'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Dispatcher rendering the dedicated animated automotive graphic for each
 * GUJAPPA MOTORS service category.
 */
export function MotorsServiceGraphic({ type }) {
  switch (type) {
    case 'paid-service':
      return <PaidServiceGraphic />;
    case 'running-repairs':
      return <RunningRepairsGraphic />;
    case 'accident-repairs':
      return <AccidentRepairsGraphic />;
    case 'tin-work-painting':
      return <TinWorkPaintingGraphic />;
    default:
      return <PaidServiceGraphic />;
  }
}
