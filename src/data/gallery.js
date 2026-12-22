/**
 * Gallery image catalog with category filtering for homepage and /gallery route.
 * Visuals are representative automotive photography until real Pudukkottai branch photos are supplied.
 */

export const GALLERY_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'workshop', label: 'Motors & Bodyshop' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'alignment', label: 'Alignment & Tyres' },
  { id: 'ceramic', label: 'Nano Ceramic & PPF' },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-hero-studio',
    src: '/images/hero-automotive.jpg',
    title: 'Executive Vehicle Care Bay',
    category: 'workshop',
    categoryLabel: 'Motors & Bodyshop',
    alt: 'Dark navy luxury SUV parked inside a modern automotive care studio',
  },
  {
    id: 'gal-workshop-lift',
    src: '/images/about-workshop.jpg',
    title: 'Paid Service & Multi-Brand Lift Bay',
    category: 'workshop',
    categoryLabel: 'Motors & Bodyshop',
    alt: 'Modern automotive service workshop with clean epoxy floor and vehicle on hydraulic lift',
  },
  {
    id: 'gal-diagnostics',
    src: '/images/motors-card.jpg',
    title: 'Running Repairs & Diagnostics',
    category: 'workshop',
    categoryLabel: 'Motors & Bodyshop',
    alt: 'Technician performing digital diagnostics on a modern vehicle engine bay',
  },
  {
    id: 'gal-engine-bay',
    src: '/images/gallery-engine.jpg',
    title: 'Tin Work, Bodyshop & Engine Bay',
    category: 'workshop',
    categoryLabel: 'Motors & Bodyshop',
    alt: 'Close-up of clean automotive engine components and organized precision tools',
  },
  {
    id: 'gal-interior-cockpit',
    src: '/images/accessories-card.jpg',
    title: 'Infotainment & Leather Seat Upgrade',
    category: 'accessories',
    categoryLabel: 'Accessories',
    alt: 'Upgraded luxury car cabin with leather seating and large infotainment display',
  },
  {
    id: 'gal-audio-upgrade',
    src: '/images/gallery-audio.jpg',
    title: 'Audio & Cockpit Finishing',
    category: 'accessories',
    categoryLabel: 'Accessories',
    alt: 'Modern automotive interior showing upgraded audio speaker trim and cockpit finishes',
  },
  {
    id: 'gal-alignment-bay',
    src: '/images/alignment-card.jpg',
    title: '3D Wheel Alignment Calibration',
    category: 'alignment',
    categoryLabel: 'Alignment & Tyres',
    alt: 'Laser alignment targets fitted to machined alloy wheels on a 3D alignment rack',
  },
  {
    id: 'gal-tyre-showroom',
    src: '/images/gallery-tyres.jpg',
    title: 'Tyre Showroom & Solutions',
    category: 'alignment',
    categoryLabel: 'Alignment & Tyres',
    alt: 'Clean modern tyre showroom displaying passenger vehicle tyres on deep navy steel racks',
  },
  {
    id: 'gal-suspension-brake',
    src: '/images/gallery-suspension.jpg',
    title: 'Brake & Suspension Inspection',
    category: 'alignment',
    categoryLabel: 'Alignment & Tyres',
    alt: 'Close-up of modern brake caliper, ventilated rotor and suspension assembly',
  },
  {
    id: 'gal-ceramic-finish',
    src: '/images/nano-ceramic-card.jpg',
    title: 'Hydrophobic Nano Ceramic Finish',
    category: 'ceramic',
    categoryLabel: 'Nano Ceramic & PPF',
    alt: 'Deep navy car hood exhibiting mirror gloss and water beading from ceramic coating',
  },
  {
    id: 'gal-paint-correction',
    src: '/images/gallery-detailing.jpg',
    title: 'PPF, Graphene Prep & Studio Polishing',
    category: 'ceramic',
    categoryLabel: 'Nano Ceramic & PPF',
    alt: 'Detailing specialist polishing dark sedan paintwork under studio LED lighting',
  },
];
