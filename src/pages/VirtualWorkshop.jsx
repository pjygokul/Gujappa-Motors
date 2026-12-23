import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Box,
  Footprints,
  Maximize2,
  Minimize2,
  Compass,
  Tag,
  Home as HomeIcon,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  LogOut,
  MousePointerClick,
  Layers,
  Building2,
  Sparkles,
  Crosshair,
  Map as MapIcon,
  Clapperboard,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { Logo } from '../components/Logo';
import { WorkshopScene } from '../components/virtual-workshop/WorkshopScene';
import { WorkshopNavigation } from '../components/virtual-workshop/WorkshopNavigation';
import { WorkshopInfoPanel } from '../components/virtual-workshop/WorkshopInfoPanel';
import { CinematicOverlay } from '../components/virtual-workshop/CinematicOverlay';
import { CINEMATIC_TOURS, CINEMATIC_FACILITY_ORDER } from '../data/cinematicTours';
import {
  WORKSHOP_CONFIG,
  WORKSHOP_ZONES,
  WORKSHOP_ZONE_GROUPS,
  WALKTHROUGH_OBSTACLES,
} from '../data/workshopZones';
import {
  ACCESSORIES_STUDIO_CONFIG,
  ACCESSORIES_STUDIO_ZONES,
  ACCESSORIES_STUDIO_GROUPS,
  ACCESSORIES_WALKTHROUGH_OBSTACLES,
} from '../data/accessoriesStudioZones';
import {
  ALIGNMENT_CONFIG,
  ALIGNMENT_ZONES,
  ALIGNMENT_GROUPS,
  ALIGNMENT_WALKTHROUGH_OBSTACLES,
} from '../data/alignmentZones';

const MASTER_CONFIG = {
  title: 'GUJAPPA Master Campus Map',
  bounds: { minX: -70, maxX: 120, minZ: -95, maxZ: 65 },
  defaultCamera: {
    position: [16, 134, 122],
    target: [18, 0, -8],
  },
  walkthroughStart: {
    position: [0, 1.75, 34],
    yaw: 0,
  },
};

const FACILITIES = {
  master: {
    id: 'master',
    label: 'GUJAPPA MASTER MAP',
    shortLabel: 'Master Campus Map',
    badge: 'Overall Master Experience',
    heading: 'GUJAPPA MASTER VIRTUAL EXPERIENCE',
    subheading:
      'Explore our complete Pudukkottai – Madurai Road campus from Malaiyeedu Roundabout to TVS Roundabout. Click any GUJAPPA unit directly in 3D to jump into its dedicated virtual experience.',
    config: MASTER_CONFIG,
    zones: [],
    groups: [],
    obstacles: [],
    previewImage: '/images/hero-automotive.jpg',
    stats: [
      { value: '3', label: '3D Campuses' },
      { value: '4', label: 'Business Verticals' },
      { value: '49', label: 'Interactive Zones' },
      { value: '2', label: 'Roundabout Links' },
    ],
    backLink: { to: '/businesses', label: 'View All Businesses' },
  },
  'accessories-ceramic': {
    id: 'accessories-ceramic',
    label: 'ACCESSORIES, NANO CERAMIC & CAR WASH',
    shortLabel: 'Accessories & Ceramic',
    badge: '21 Blueprint Zones',
    heading: 'EXPLORE ACCESSORIES & NANO CERAMIC',
    subheading:
      'Tour our Pudukkottai – Madurai Road studio featuring Leather Inventory & Seat Fitting, 5-bay Car Fitting Area, Ceramic & Polishing Studios, Car Wash Bays, Entry Gate and Bike Wing.',
    config: ACCESSORIES_STUDIO_CONFIG,
    zones: ACCESSORIES_STUDIO_ZONES,
    groups: ACCESSORIES_STUDIO_GROUPS,
    obstacles: ACCESSORIES_WALKTHROUGH_OBSTACLES,
    previewImage: '/images/nano-ceramic-hero.jpg',
    stats: [
      { value: '5', label: 'Car Fitting Bays' },
      { value: '2', label: 'Ceramic Studios' },
      { value: '9', label: 'Wash & Cleaning' },
      { value: '21', label: 'Mapped Zones' },
    ],
    backLink: { to: '/accessories', label: 'Back to GUJAPPA ACCESSORIES' },
  },
  motors: {
    id: 'motors',
    label: 'GUJAPPA MOTORS',
    shortLabel: 'Motors Workshop',
    badge: '20 Blueprint Zones',
    heading: 'EXPLORE GUJAPPA MOTORS',
    subheading:
      'Experience our workshop virtually. Discover our 15-bay Service Bay, 10-bay Tinkering Area, Paint Booth, Delivery Area and Bridge Company Entry Point.',
    config: WORKSHOP_CONFIG,
    zones: WORKSHOP_ZONES,
    groups: WORKSHOP_ZONE_GROUPS,
    obstacles: WALKTHROUGH_OBSTACLES,
    previewImage: '/images/motors-hero.jpg',
    stats: [
      { value: '15', label: 'Service Bays' },
      { value: '10', label: 'Tinkering Bays' },
      { value: '20', label: 'Mapped Zones' },
      { value: '2', label: '3D Modes' },
    ],
    backLink: { to: '/motors', label: 'Back to GUJAPPA MOTORS' },
  },
  alignment: {
    id: 'alignment',
    label: 'GUJAPPA WHEEL ALIGNMENT',
    shortLabel: 'Wheel Alignment',
    badge: '8 Blueprint Zones',
    heading: 'EXPLORE WHEEL ALIGNMENT & TYRES',
    subheading:
      'Tour our Pudukkottai – Madurai Road alignment facility featuring Tyre Inventory, Office & Customer Lounge, 3D Wheel Alignment Bay, Wheel Balancing Area, Car Waiting Areas and Yard.',
    config: ALIGNMENT_CONFIG,
    zones: ALIGNMENT_ZONES,
    groups: ALIGNMENT_GROUPS,
    obstacles: ALIGNMENT_WALKTHROUGH_OBSTACLES,
    previewImage: '/images/alignment-hero.jpg',
    stats: [
      { value: '1', label: '3D Alignment Bay' },
      { value: '1', label: 'Wheel Balancing Area' },
      { value: '2', label: 'Waiting Zones' },
      { value: '8', label: 'Mapped Zones' },
    ],
    backLink: { to: '/alignment', label: 'Back to GUJAPPA WHEEL ALIGNMENT' },
  },
};

export function VirtualWorkshop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramInit = searchParams.get('facility');
  const initialFacility = FACILITIES[paramInit] ? paramInit : 'master';

  const containerRef = useRef(null);
  const touchInputRef = useRef({ fwd: 0, strafe: 0 });

  const [facilityId, setFacilityId] = useState(initialFacility);
  const [launched, setLaunched] = useState(true); // Immediately show interactive Master Map!
  const [mode, setMode] = useState('orbit');
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [hoveredZoneId, setHoveredZoneId] = useState(null);
  const [showLabels, setShowLabels] = useState(true);
  const [showRoof, setShowRoof] = useState(false);
  const [navOpen, setNavOpen] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth >= 768 : false)
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);
  const [pointerLockTick, setPointerLockTick] = useState(0);
  const [cinematicActive, setCinematicActive] = useState(
    () => searchParams.get('cinematic') === '1'
  );
  const [cinematicPaused, setCinematicPaused] = useState(false);
  const [cinematicIndex, setCinematicIndex] = useState(0);
  const [cinematicAutoChain, setCinematicAutoChain] = useState(true);

  useEffect(() => {
    const param = searchParams.get('facility');
    const wantCinematic = searchParams.get('cinematic') === '1';
    if (param && FACILITIES[param] && param !== facilityId) {
      setFacilityId(param);
      setSelectedZoneId(null);
      setHoveredZoneId(null);
      setMode('orbit');
      setCinematicIndex(0);
      setResetNonce((n) => n + 1);
    }
    if (wantCinematic) {
      setMode('orbit');
      setSelectedZoneId(null);
      setNavOpen(false);
      setCinematicActive(true);
      setCinematicPaused(false);
    }
  }, [searchParams, facilityId]);

  const activeFacility = FACILITIES[facilityId];
  const isMaster = facilityId === 'master';
  const cinematicStops = CINEMATIC_TOURS[facilityId] || [];
  const currentCinematicStop =
    cinematicStops[cinematicIndex] || cinematicStops[0] || null;
  const selectedZone = selectedZoneId
    ? activeFacility.zones.find((z) => z.id === selectedZoneId) || null
    : null;

  const switchFacility = (nextId, keepCinematic = false) => {
    if (!FACILITIES[nextId]) return;
    setFacilityId(nextId);
    setLaunched(true);
    setSelectedZoneId(null);
    setHoveredZoneId(null);
    setMode('orbit');
    setCinematicIndex(0);
    if (!keepCinematic) {
      setCinematicActive(false);
      setCinematicPaused(false);
    } else {
      setCinematicActive(true);
      setCinematicPaused(false);
      setNavOpen(false);
    }
    setResetNonce((n) => n + 1);
    setSearchParams(
      keepCinematic ? { facility: nextId, cinematic: '1' } : { facility: nextId },
      { replace: true }
    );
    window.setTimeout(() => {
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const startCinematic = () => {
    setMode('orbit');
    setLaunched(true);
    setSelectedZoneId(null);
    setHoveredZoneId(null);
    setNavOpen(false);
    setCinematicIndex(0);
    setCinematicPaused(false);
    setCinematicActive(true);
    window.setTimeout(() => {
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const stopCinematic = () => {
    setCinematicActive(false);
    setCinematicPaused(false);
    setResetNonce((n) => n + 1);
    if (searchParams.get('cinematic')) {
      setSearchParams({ facility: facilityId }, { replace: true });
    }
  };

  const handleCinematicNext = () => {
    if (cinematicStops.length === 0) return;
    if (cinematicIndex < cinematicStops.length - 1) {
      setCinematicIndex((i) => i + 1);
      return;
    }
    if (cinematicAutoChain) {
      const orderIdx = CINEMATIC_FACILITY_ORDER.indexOf(facilityId);
      const nextFacilityId =
        CINEMATIC_FACILITY_ORDER[(orderIdx + 1) % CINEMATIC_FACILITY_ORDER.length];
      switchFacility(nextFacilityId, true);
    } else {
      setCinematicIndex(0);
    }
  };

  const handleCinematicPrev = () => {
    if (cinematicStops.length === 0) return;
    setCinematicIndex((i) => (i - 1 + cinematicStops.length) % cinematicStops.length);
  };

  const handleOpenZoneFromCinematic = (zoneId) => {
    setCinematicActive(false);
    setCinematicPaused(false);
    setMode('orbit');
    setSelectedZoneId(zoneId);
  };

  // Auto-advance timer for Cinematic Mode
  useEffect(() => {
    if (!cinematicActive || cinematicPaused || !currentCinematicStop) return;
    const ms = currentCinematicStop.durationMs || 4800;
    const timer = window.setTimeout(() => {
      if (cinematicIndex < cinematicStops.length - 1) {
        setCinematicIndex((i) => i + 1);
      } else if (cinematicAutoChain) {
        const orderIdx = CINEMATIC_FACILITY_ORDER.indexOf(facilityId);
        const nextFacilityId =
          CINEMATIC_FACILITY_ORDER[(orderIdx + 1) % CINEMATIC_FACILITY_ORDER.length];
        switchFacility(nextFacilityId, true);
      } else {
        setCinematicIndex(0);
      }
    }, ms);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cinematicActive, cinematicPaused, cinematicIndex, facilityId, cinematicAutoChain]);

  const launchMode = (targetMode) => {
    setCinematicActive(false);
    setCinematicPaused(false);
    setMode(targetMode);
    setLaunched(true);
    if (targetMode === 'walkthrough') {
      setSelectedZoneId(null);
      setNavOpen(false);
    } else {
      setResetNonce((n) => n + 1);
    }
    window.setTimeout(() => {
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectZone = (zoneId) => {
    setCinematicActive(false);
    setCinematicPaused(false);
    setMode('orbit');
    setLaunched(true);
    setSelectedZoneId(zoneId);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setNavOpen(false);
    }
  };

  const handleResetOverview = () => {
    setCinematicActive(false);
    setCinematicPaused(false);
    setMode('orbit');
    setSelectedZoneId(null);
    setResetNonce((n) => n + 1);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const bindTouch = (axis, value) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      touchInputRef.current[axis] = value;
    },
    onPointerUp: () => {
      touchInputRef.current[axis] = 0;
    },
    onPointerLeave: () => {
      touchInputRef.current[axis] = 0;
    },
    onPointerCancel: () => {
      touchInputRef.current[axis] = 0;
    },
  });

  return (
    <>
      <SEO
        title="Master Virtual Experience — Interactive 3D Campus | GUJAPPA"
        description="Explore the complete GUJAPPA campus on Pudukkottai – Madurai Road from Malaiyeedu Roundabout to TVS Roundabout. Enter interactive 3D tours for Motors, Accessories, Wheel Alignment and Nano Ceramic."
        path="/virtual-workshop"
        image={activeFacility.previewImage}
      />

      {/* Premium Header + 4-Option Facility Switcher */}
      <section className="bg-automotive-grid bg-[#092D63] py-12 text-white lg:py-16">
        <div className="container-gujappa">
          <div className="mb-7 inline-flex flex-wrap gap-2 rounded-xl border border-white/15 bg-white/5 p-1.5 backdrop-blur-sm">
            {[
              { id: 'master', label: 'Master Map', icon: MapIcon },
              { id: 'accessories-ceramic', label: 'Accessories & Nano Ceramic', icon: Sparkles },
              { id: 'motors', label: 'GUJAPPA MOTORS', icon: Building2 },
              { id: 'alignment', label: 'Wheel Alignment', icon: Crosshair },
            ].map((item) => {
              const Icon = item.icon;
              const active = facilityId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchFacility(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-heading text-[11px] font-bold uppercase tracking-[0.09em] transition-all ${
                    active
                      ? 'bg-[#F58220] text-white shadow'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center gap-4">
                {facilityId === 'motors' ? (
                  <Logo variant="motors" />
                ) : (
                  <Logo variant="dark" />
                )}
                <span className="rounded-full border border-[#F58220]/50 bg-[#F58220]/15 px-3.5 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-[#F58220]">
                  {activeFacility.badge}
                </span>
              </div>

              <h1 className="font-heading text-3xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.1rem]">
                {activeFacility.heading}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {activeFacility.subheading}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={startCinematic}
                  className="btn-primary"
                >
                  <Clapperboard className="h-4 w-4" />
                  <span>Cinematic Mode</span>
                </button>
                {!isMaster && (
                  <>
                    <button
                      type="button"
                      onClick={() => switchFacility('master')}
                      className="btn-outline-light"
                    >
                      <MapIcon className="h-4 w-4" />
                      <span>Back to Master Map</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => launchMode('walkthrough')}
                      className="btn-outline-light"
                    >
                      <Footprints className="h-4 w-4" />
                      <span>Start Virtual Walkthrough</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="hidden rounded-xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm lg:col-span-4 lg:block">
              <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#F58220]">
                {activeFacility.badge}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-200">
                {activeFacility.stats.map((s) => (
                  <div key={s.label} className="rounded bg-white/5 p-3">
                    <span className="block font-heading text-xl font-extrabold text-white">
                      {s.value}
                    </span>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 3D Viewport Stage */}
      <section
        ref={containerRef}
        className="relative h-[80vh] min-h-[580px] w-full overflow-hidden border-y border-gujappa-border bg-[#E6EDF4]"
      >
        {launched ? (
          <>
            <WorkshopScene
              facility={facilityId}
              config={activeFacility.config}
              zones={activeFacility.zones}
              obstacles={activeFacility.obstacles}
              mode={mode}
              selectedZone={selectedZone}
              selectedZoneId={selectedZoneId}
              hoveredZoneId={hoveredZoneId}
              onSelectZone={handleSelectZone}
              onSelectFacility={switchFacility}
              onHoverZone={setHoveredZoneId}
              showLabels={showLabels}
              showRoof={showRoof}
              resetNonce={resetNonce}
              touchInputRef={touchInputRef}
              requestPointerLock={pointerLockTick}
              cinematicActive={cinematicActive}
              cinematicPaused={cinematicPaused}
              cinematicStop={currentCinematicStop}
            />

            <CinematicOverlay
              active={cinematicActive}
              facilityLabel={activeFacility.shortLabel}
              stops={cinematicStops}
              currentIndex={cinematicIndex}
              paused={cinematicPaused}
              autoChain={cinematicAutoChain}
              onTogglePause={() => setCinematicPaused((p) => !p)}
              onPrev={handleCinematicPrev}
              onNext={handleCinematicNext}
              onJumpTo={(idx) => setCinematicIndex(idx)}
              onToggleAutoChain={() => setCinematicAutoChain((c) => !c)}
              onEnterFacility={(nextId) => switchFacility(nextId, true)}
              onOpenZone={handleOpenZoneFromCinematic}
              onExit={stopCinematic}
            />

            {!isMaster && !cinematicActive && (
              <>
                <WorkshopNavigation
                  zones={activeFacility.zones}
                  groups={activeFacility.groups}
                  selectedZoneId={selectedZoneId}
                  onSelectZone={handleSelectZone}
                  open={navOpen}
                  onToggle={() => setNavOpen((prev) => !prev)}
                />

                <WorkshopInfoPanel
                  zone={selectedZone}
                  onClose={() => setSelectedZoneId(null)}
                  onResetOverview={handleResetOverview}
                />
              </>
            )}

            {/* Top-Right Compact Toolbar (single scrollable row on mobile, never covers drawer close button) */}
            {!cinematicActive && (
              <div className="absolute left-3 right-3 top-3 z-20 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 sm:left-auto sm:flex-wrap sm:justify-end sm:overflow-visible sm:pb-0 [&_button]:shrink-0">
                <button
                  type="button"
                  onClick={startCinematic}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#F58220] px-3 py-2 font-heading text-[10px] font-bold uppercase tracking-[0.08em] text-white shadow-md transition-colors hover:bg-[#DA6800]"
                >
                  <Clapperboard className="h-3.5 w-3.5" />
                  <span>Cinematic</span>
                </button>

                {!isMaster && (
                  <button
                    type="button"
                    onClick={() => switchFacility('master')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#092D63]/95 px-3 py-2 font-heading text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-md backdrop-blur-md transition-colors hover:bg-[#F58220]"
                  >
                    <MapIcon className="h-3.5 w-3.5" />
                    <span>Master Map</span>
                  </button>
                )}

              <button
                type="button"
                onClick={handleResetOverview}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#092D63]/95 px-3 py-2 font-heading text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-md backdrop-blur-md transition-colors hover:bg-[#F58220]"
              >
                <HomeIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Overview</span>
              </button>

              {!isMaster && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      mode === 'orbit' ? launchMode('walkthrough') : handleResetOverview()
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-heading text-[10px] font-semibold uppercase tracking-[0.08em] shadow-md backdrop-blur-md transition-colors ${
                      mode === 'walkthrough'
                        ? 'border-white bg-[#F58220] text-white'
                        : 'border-white/25 bg-[#092D63]/95 text-white hover:bg-[#F58220]'
                    }`}
                  >
                    <Footprints className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {mode === 'walkthrough' ? 'Exit Walkthrough' : 'Walkthrough'}
                    </span>
                  </button>

                  {mode === 'orbit' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowLabels((s) => !s)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-heading text-[10px] font-semibold uppercase tracking-[0.08em] shadow-md backdrop-blur-md transition-colors ${
                          showLabels
                            ? 'border-[#F58220] bg-white text-[#092D63]'
                            : 'border-white/25 bg-[#092D63]/95 text-white hover:bg-[#F58220]'
                        }`}
                      >
                        <Tag className="h-3.5 w-3.5" />
                        <span className="hidden md:inline">Labels</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowRoof((s) => !s)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-heading text-[10px] font-semibold uppercase tracking-[0.08em] shadow-md backdrop-blur-md transition-colors ${
                          showRoof
                            ? 'border-[#F58220] bg-white text-[#092D63]'
                            : 'border-white/25 bg-[#092D63]/95 text-white hover:bg-[#F58220]'
                        }`}
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span className="hidden md:inline">Roof</span>
                      </button>
                    </>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-[#092D63]/95 text-white shadow-md backdrop-blur-md transition-colors hover:bg-[#F58220]"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              {!isMaster && (
                <button
                  type="button"
                  onClick={() => switchFacility('master')}
                  aria-label="Exit to master map"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-black/75 px-3 py-2 font-heading text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-md backdrop-blur-md transition-colors hover:bg-red-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Exit</span>
                </button>
              )}
              </div>
            )}

            {mode === 'orbit' ? (
              !cinematicActive && (
                <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/25 bg-[#092D63]/90 px-4 py-1.5 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md md:flex">
                  <MousePointerClick className="h-3.5 w-3.5 text-[#F58220]" />
                  <span>
                    {isMaster
                      ? 'Click Any GUJAPPA Unit to Enter Its 3D Virtual Experience'
                      : 'Drag to Rotate · Scroll to Zoom · Click Any Zone to Explore'}
                  </span>
                </div>
              )
            ) : (
              <>
                <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full border border-white/20 bg-[#092D63]/90 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-md">
                  <span>WASD / Arrows to Walk · Drag Mouse to Look</span>
                  <button
                    type="button"
                    onClick={() => setPointerLockTick((t) => t + 1)}
                    className="hidden rounded bg-[#F58220] px-2.5 py-0.5 text-[10px] text-white md:inline-block"
                  >
                    Lock Mouse
                  </button>
                </div>

                <div className="absolute bottom-16 left-4 z-20 grid grid-cols-3 gap-1.5 md:hidden">
                  <div />
                  <button
                    type="button"
                    {...bindTouch('fwd', 1)}
                    aria-label="Walk forward"
                    className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#092D63]/90 text-white shadow-lg active:bg-[#F58220]"
                  >
                    <ArrowUp className="h-5 w-5" />
                  </button>
                  <div />
                  <button
                    type="button"
                    {...bindTouch('strafe', -1)}
                    aria-label="Walk left"
                    className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#092D63]/90 text-white shadow-lg active:bg-[#F58220]"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    {...bindTouch('fwd', -1)}
                    aria-label="Walk backward"
                    className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#092D63]/90 text-white shadow-lg active:bg-[#F58220]"
                  >
                    <ArrowDown className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    {...bindTouch('strafe', 1)}
                    aria-label="Walk right"
                    className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#092D63]/90 text-white shadow-lg active:bg-[#F58220]"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </>
            )}
          </>
        ) : null}
      </section>

      {/* Bottom Cards: Units (Master Mode) OR Zone Grid (Unit Mode) */}
      <section className="bg-white py-16">
        <div className="container-gujappa">
          {isMaster ? (
            <>
              <span className="section-eyebrow">
                <span className="inline-block h-[2px] w-7 bg-[#F58220]" />
                <span>Jump Directly Into Any Facility</span>
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold text-[#092D63] sm:text-3xl">
                GUJAPPA Campus Units
              </h2>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {[
                  {
                    id: 'accessories-ceramic',
                    num: '01 & 04',
                    title: 'Accessories, Nano Ceramic & Car Wash',
                    desc: '21-zone studio with Car Fitting bays, Leather Inventory & Seat Fitting, Glass Tint, Ceramic & PPF LED studios, Car Wash and Bike Wing.',
                    img: '/images/nano-ceramic-hero.jpg',
                  },
                  {
                    id: 'motors',
                    num: '02',
                    title: 'GUJAPPA MOTORS',
                    desc: '20-zone multi-brand workshop featuring 15 Service Bays, 10 Tinkering Bays, Paint Booth, Spare Inventory, Delivery Area and Bridge Entry.',
                    img: '/images/motors-hero.jpg',
                  },
                  {
                    id: 'alignment',
                    num: '03',
                    title: 'GUJAPPA WHEEL ALIGNMENT',
                    desc: '8-zone alignment facility with Tyre Inventory, Office & Customer Lounge, 3D Wheel Alignment Bay, Wheel Balancing Area, Car Waiting Areas and Yard.',
                    img: '/images/alignment-hero.jpg',
                  },
                ].map((unit) => (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => switchFacility(unit.id)}
                    className="group overflow-hidden rounded-xl border border-gujappa-border bg-white text-left shadow-card transition-all hover:-translate-y-1 hover:border-[#F58220] hover:shadow-card-hover"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img
                        src={unit.img}
                        alt={unit.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3.5 top-3.5 rounded bg-[#F58220] px-2.5 py-1 font-heading text-[10px] font-bold text-white">
                        {unit.num}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="font-heading text-lg font-bold text-[#092D63] group-hover:text-[#F58220]">
                        {unit.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-gujappa-muted">
                        {unit.desc}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] text-[#092D63] group-hover:text-[#F58220]">
                        <span>Enter 3D Experience</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="section-eyebrow">
                    <span className="inline-block h-[2px] w-7 bg-[#F58220]" />
                    <span>{activeFacility.badge}</span>
                  </span>
                  <h2 className="mt-2 font-heading text-2xl font-bold text-[#092D63] sm:text-3xl">
                    Click Any Zone to Focus the 3D Camera
                  </h2>
                </div>
                <Link to={activeFacility.backLink.to} className="btn-outline-navy shrink-0">
                  <span>{activeFacility.backLink.label}</span>
                </Link>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                {activeFacility.zones.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectZone(zone.id)}
                    className="flex flex-col items-start rounded-lg border border-gujappa-border bg-gujappa-silver/50 p-3.5 text-left transition-all hover:border-[#F58220] hover:bg-white hover:shadow-card"
                  >
                    <span className="font-heading text-[10px] font-bold text-[#F58220]">
                      {zone.number}
                    </span>
                    <span className="mt-1 font-heading text-xs font-bold leading-snug text-[#092D63]">
                      {zone.name}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default VirtualWorkshop;
