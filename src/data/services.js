/**
 * Official service structure for GUJAPPA business verticals.
 * Editable central configuration — subject to final management confirmation.
 */

export const MOTORS_CATEGORIES = [
  {
    id: 'paid-service',
    code: 'A',
    title: 'Paid Service',
    subtitle: 'Scheduled care designed to maintain vehicle reliability and longevity.',
    iconName: 'CalendarCheck',
    image: '/images/about-workshop.jpg',
    items: [
      'Periodic maintenance',
      'Complete vehicle servicing',
      'Engine oil and filter replacement',
      'General inspection',
      'Preventive maintenance',
    ],
  },
  {
    id: 'running-repairs',
    code: 'B',
    title: 'Running Repairs',
    subtitle: 'Comprehensive diagnostics and corrective mechanical, electrical and AC work.',
    iconName: 'Wrench',
    image: '/images/motors-card.jpg',
    items: [
      'Mechanical repairs',
      'Engine-related repairs',
      'Transmission repairs',
      'Electrical repairs',
      'AC repairs',
      'Suspension repairs',
      'Brake system repairs',
      'Diagnostics and troubleshooting',
    ],
  },
  {
    id: 'accident-repairs',
    code: 'C',
    title: 'Accident Repairs',
    subtitle: 'End-to-end collision recovery, restoration and claim coordination.',
    iconName: 'CarFront',
    image: '/images/gallery-engine.jpg',
    items: [
      'Accident damage assessment',
      'Body repair and tin work',
      'Denting',
      'Painting',
      'Vehicle restoration',
      'Panel replacement',
      'Insurance claim assistance',
    ],
  },
];

export const MOTORS_TIN_WORK_HIGHLIGHTS = [
  {
    title: 'Denting & Panel Alignment',
    description:
      'Careful metal shaping, panel replacement and bodyline alignment prior to surface preparation.',
  },
  {
    title: 'Bodywork & Tin Work',
    description:
      'Structured accident restoration addressing structural dents and damaged exterior panels.',
  },
  {
    title: 'Paint Preparation & Priming',
    description:
      'Methodical surface levelling, sanding and primer preparation aimed at smooth final adhesion.',
  },
  {
    title: 'Vehicle Painting & Refinishing',
    description:
      'Controlled paint application and clearcoat finishing to restore cohesive exterior appearance.',
  },
];

export const SUPPORTED_CAR_BRANDS = [
  { id: 'maruti-suzuki', name: 'Maruti Suzuki', logo: '/logos/brands/maruti-suzuki.png' },
  { id: 'hyundai', name: 'Hyundai', logo: '/logos/brands/hyundai.png' },
  { id: 'tata-motors', name: 'Tata Motors', logo: '/logos/brands/tata-motors.png' },
  { id: 'mahindra', name: 'Mahindra', logo: '/logos/brands/mahindra.png' },
  { id: 'kia', name: 'Kia', logo: '/logos/brands/kia.png' },
  { id: 'toyota', name: 'Toyota', logo: '/logos/brands/toyota.png' },
  { id: 'honda', name: 'Honda', logo: '/logos/brands/honda.png' },
  { id: 'mg-motor', name: 'MG Motor', logo: '/logos/brands/mg-motor.png' },
  { id: 'renault', name: 'Renault', logo: '/logos/brands/renault.png' },
  { id: 'skoda', name: 'Škoda', logo: '/logos/brands/skoda.png' },
  { id: 'volkswagen', name: 'Volkswagen', logo: '/logos/brands/volkswagen.png' },
  { id: 'nissan', name: 'Nissan', logo: '/logos/brands/nissan.png' },
  { id: 'citroen', name: 'Citroën', logo: '/logos/brands/citroen.png' },
  { id: 'jeep', name: 'Jeep', logo: '/logos/brands/jeep.png' },
  { id: 'audi', name: 'Audi', logo: '/logos/brands/audi.png' },
  { id: 'bmw', name: 'BMW', logo: '/logos/brands/bmw.png' },
  { id: 'mercedes-benz', name: 'Mercedes-Benz', logo: '/logos/brands/benz.png' },
  { id: 'other-brands', name: 'Other Brand Vehicles', subtitle: 'All Makes Welcome', isOther: true },
];

export const INSURANCE_ASSISTANCE_ITEMS = [
  'Insurance claim assistance',
  'Accident damage inspection',
  'Repair coordination',
  'Bodywork and painting',
  'Vehicle restoration',
];

export const ACCESSORIES_CATEGORIES = [
  {
    id: 'car-audio-entertainment',
    code: '01',
    title: 'Car Audio & Entertainment',
    iconName: 'Volume2',
    description: 'Cleanly integrated multimedia displays, speakers and acoustic upgrades.',
    items: [
      'Touchscreen infotainment systems',
      'Android music systems',
      'Component and coaxial speakers',
      'Subwoofers and amplifiers',
      'Tweeters and audio upgrades',
      'Reverse cameras and parking displays',
    ],
    image: '/images/gallery-audio.jpg',
  },
  {
    id: 'automotive-lighting',
    code: '02',
    title: 'Automotive Lighting',
    iconName: 'Lightbulb',
    description: 'High-clarity exterior lamps and refined cabin lighting enhancements.',
    items: [
      'LED headlights',
      'Projector headlights',
      'Fog lamps',
      'DRL lights',
      'Auxiliary and off-road lights',
      'Interior ambient lighting',
      'Tail lamps and indicator upgrades',
    ],
    image: '/images/hero-automotive.jpg',
  },
  {
    id: 'exterior-styling-body',
    code: '03',
    title: 'Exterior Styling & Body Accessories',
    iconName: 'Car',
    description: 'Functional guards, rails and styling elements fitted cleanly to your vehicle.',
    items: [
      'Front and rear bumpers',
      'Body kits and bumper guards',
      'Side skirts and spoilers',
      'Door visors and rain guards',
      'Mud flaps',
      'Roof rails and carriers',
      'Chrome accessories and exterior trims',
    ],
    image: '/images/accessories-card.jpg',
  },
  {
    id: 'car-horns-electrical',
    code: '04',
    title: 'Car Horns & Electrical Accessories',
    iconName: 'Zap',
    description: 'Reliable acoustic signalling and clean electrical fitment components.',
    items: [
      'Premium horns',
      'Dual-tone horns',
      'Air horns',
      'Wiring harnesses',
      'Relays and electrical accessories',
      'Switches and connectors',
    ],
    image: '/images/gallery-engine.jpg',
  },
  {
    id: 'window-films-protection',
    code: '05',
    title: 'Window Films & Car Protection',
    iconName: 'ShieldCheck',
    description: 'Thermal window films, surface protection layers and exterior styling wraps.',
    items: [
      'Heat-rejection window films',
      'Sun-control films',
      'UV-protection films',
      'Paint protection films (PPF)',
      'Ceramic coating',
      'Car body protection',
      'Decorative and styling stickers',
    ],
    image: '/images/nano-ceramic-card.jpg',
  },
  {
    id: 'interior-accessories',
    code: '06',
    title: 'Interior Accessories',
    iconName: 'Armchair',
    description: 'Tailored seating, mats and cabin refinements for everyday comfort.',
    items: [
      'Premium seat covers',
      'Floor mats and 7D mats',
      'Steering wheel covers',
      'Dashboard accessories',
      'Interior lighting',
      'Door sill plates',
      'Neck and lumbar cushions',
    ],
    image: '/images/accessories-card.jpg',
  },
  {
    id: 'safety-convenience',
    code: '07',
    title: 'Safety & Convenience Accessories',
    iconName: 'Camera',
    description: 'Smart driving awareness tools, cameras and roadside essentials.',
    items: [
      'Reverse parking sensors',
      'Dash cameras',
      'Blind-spot mirrors',
      'Tyre pressure monitoring systems',
      'Mobile holders',
      'Fast car chargers',
      'Emergency and roadside accessories',
    ],
    image: '/images/gallery-audio.jpg',
  },
  {
    id: 'comfort-utility',
    code: '08',
    title: 'Comfort & Utility Accessories',
    iconName: 'Briefcase',
    description: 'Practical cabin organisers, shades and daily convenience additions.',
    items: [
      'Car perfumes and fragrances',
      'Sunshades',
      'Armrests',
      'Boot mats and organisers',
      'Seat-back organisers',
      'Portable vacuum cleaners',
    ],
    image: '/images/accessories-card.jpg',
  },
];

export const ACCESSORY_BRAND_GROUPS = [
  {
    id: 'audio-entertainment',
    title: 'Audio & Entertainment',
    brands: ['JBL', 'Sony', 'Pioneer', 'Blaupunkt', 'Alpine', 'Kenwood', 'Infinity', 'Harman Kardon'],
  },
  {
    id: 'lights-led',
    title: 'Lights & LED Accessories',
    brands: ['Philips', 'Osram', 'Hella', 'Bosch', 'Toreto'],
  },
  {
    id: 'bumpers-body-kits',
    title: 'Bumpers & Body Kits',
    brands: ['CTRACK', 'GOLD SUN'],
  },
  {
    id: 'car-horns',
    title: 'Car Horns',
    brands: ['Hella', 'Bosch', 'Roots', 'Uno Minda'],
  },
  {
    id: 'cooling-films',
    title: 'Cooling Films & Sun Control',
    brands: ['3M', 'Garware', 'LLumar', 'Blackpunk'],
  },
];

export const ALIGNMENT_SERVICES = [
  {
    id: '3d-wheel-alignment',
    title: '3D Wheel Alignment',
    description:
      'Computerised 3D wheel alignment measuring camber, caster and toe angles to help support straight tracking and balanced handling.',
    iconName: 'Crosshair',
  },
  {
    id: 'alignment-inspection',
    title: 'Wheel Alignment Inspection',
    description:
      'Diagnostic alignment assessment to spot uneven tyre wear, steering drift or geometry shifts caused by road conditions.',
    iconName: 'ScanLine',
  },
  {
    id: 'tyre-sales',
    title: 'Tyre Sales',
    description:
      'Assistance in selecting suitable passenger vehicle tyres matched to your driving needs and vehicle specifications.',
    iconName: 'CircleDot',
  },
  {
    id: 'tyre-services',
    title: 'Tyre-Related Services',
    description:
      'Complementary tyre care and fitting support aimed at smoother rolling performance and dependable road contact.',
    iconName: 'Compass',
  },
];

export const TYRE_BRANDS = [
  {
    id: 'bridgestone',
    name: 'Bridgestone',
    descriptor: 'Passenger & SUV Tyre Range',
  },
  {
    id: 'goodyear',
    name: 'Goodyear',
    descriptor: 'All-Season & Highway Tyre Range',
  },
  {
    id: 'continental',
    name: 'Continental',
    descriptor: 'Comfort & Performance Tyre Range',
  },
];

export const NANO_CERAMIC_SOLUTIONS = [
  {
    id: 'nano-ceramic-coating',
    code: 'A',
    title: 'Nano Ceramic Coating',
    eyebrow: 'Liquid Ceramic Surface Care',
    description:
      'A specialised ceramic layer applied to properly prepared exterior paintwork to enhance gloss depth, surface slickness and water-beading behaviour while making routine washing easier.',
    benefits: [
      'Deep reflective finish across painted surfaces',
      'Hydrophobic behaviour that helps shed water and light grime',
      'Prep-first application following polishing and decontamination',
    ],
    image: '/images/nano-ceramic-card.jpg',
    imageAlt: 'Deep navy car hood with hydrophobic water beading under studio lighting',
  },
  {
    id: 'ppf-coating',
    code: 'B',
    title: 'PPF Coating',
    eyebrow: 'Paint Protection Film',
    description:
      'A transparent protective polyurethane film installed over vulnerable exterior body panels to act as a physical barrier against minor road debris, light abrasions and everyday surface contact.',
    benefits: [
      'Physical surface barrier for high-impact panels and bumpers',
      'Optically clear finish designed to preserve factory paint appearance',
      'Precision installation in a controlled detailing environment',
    ],
    image: '/images/gallery-detailing.jpg',
    imageAlt: 'Automotive detailing technician working carefully on dark glossy vehicle panels',
  },
  {
    id: 'graphene-coating',
    code: 'C',
    title: 'Graphene Coating',
    eyebrow: 'Graphene-Based Surface Protection',
    description:
      'A graphene-infused protective coating engineered as an advanced option for drivers seeking a slick, high-gloss exterior finish and strong environmental resistance.',
    benefits: [
      'Rich darkened gloss depth suited to dark and metallic finishes',
      'Smooth surface tension for convenient exterior maintenance',
      'Tailored consultation based on paint condition and usage',
    ],
    image: '/images/hero-automotive.jpg',
    imageAlt: 'Mirror-gloss dark midnight-navy SUV finish inside an immaculate studio',
  },
];

export const FEATURED_SERVICES = [
  {
    id: 'feat-paid-service',
    title: 'Paid Service & Running Repairs',
    description:
      'Routine periodic maintenance, mechanical, engine, transmission, electrical, AC, suspension and brake repairs across multiple brands.',
    verticalId: 'motors',
    verticalName: 'GUJAPPA MOTORS',
    route: '/motors',
    image: '/images/motors-card.jpg',
  },
  {
    id: 'feat-tin-painting',
    title: 'Accident Repairs, Tin Work & Painting',
    description:
      'Complete denting, bodywork, paint preparation, vehicle painting and insurance claim assistance under one roof.',
    verticalId: 'motors',
    verticalName: 'GUJAPPA MOTORS',
    route: '/motors',
    image: '/images/gallery-engine.jpg',
  },
  {
    id: 'feat-accessories',
    title: 'Audio, Infotainment & Seat Covers',
    description:
      'Upgrades spanning touchscreen infotainment, speakers, lighting, leather seat covers, extra bumpers and cooling films.',
    verticalId: 'accessories',
    verticalName: 'GUJAPPA ACCESSORIES',
    route: '/accessories',
    image: '/images/accessories-card.jpg',
  },
  {
    id: 'feat-alignment',
    title: '3D Wheel Alignment & Tyre Solutions',
    description:
      'Precision 3D wheel alignment inspection and tyre solutions featuring Bridgestone, Goodyear and Continental.',
    verticalId: 'alignment',
    verticalName: 'GUJAPPA ALIGNMENT',
    route: '/alignment',
    image: '/images/alignment-card.jpg',
  },
  {
    id: 'feat-ceramic',
    title: 'Nano Ceramic & Graphene Coating',
    description:
      'Dedicated paint preparation, polishing and surface protection coatings engineered for refined gloss and care.',
    verticalId: 'nano-ceramic',
    verticalName: 'GUJAPPA NANO CERAMIC',
    route: '/nano-ceramic',
    image: '/images/nano-ceramic-card.jpg',
  },
  {
    id: 'feat-ppf',
    title: 'Paint Protection Film (PPF)',
    description:
      'Transparent film application providing a physical protective barrier over exterior panels in a controlled studio.',
    verticalId: 'nano-ceramic',
    verticalName: 'GUJAPPA NANO CERAMIC',
    route: '/nano-ceramic',
    image: '/images/gallery-detailing.jpg',
  },
];

export const TESTIMONIAL_PLACEHOLDERS = [
  {
    id: 'review-1',
    quote:
      'Verified customer feedback will be published here once actual client reviews are supplied by the GUJAPPA team.',
    author: 'Customer Review Placeholder',
    meta: 'GUJAPPA Motors · Pudukkottai',
  },
  {
    id: 'review-2',
    quote:
      'This space is reserved for genuine feedback from drivers visiting our accessories and wheel alignment bays.',
    author: 'Customer Review Placeholder',
    meta: 'GUJAPPA Accessories & Alignment',
  },
  {
    id: 'review-3',
    quote:
      'Authentic nano ceramic, PPF and graphene coating impressions will appear here as verified reviews are collected.',
    author: 'Customer Review Placeholder',
    meta: 'GUJAPPA Nano Ceramic · Pudukkottai',
  },
];
