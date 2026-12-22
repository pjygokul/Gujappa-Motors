/**
 * Central data for GUJAPPA corporate history, scale, recognitions,
 * insurance partnerships, brand partnerships, and doorstep pickup & drop.
 *
 * All figures, historical recognitions, active partnerships, and service
 * availability flags remain editable and require management confirmation
 * prior to public launch.
 */

export const JOURNEY_MILESTONES = [
  {
    id: 'beginning-2006',
    era: '2006',
    phase: 'The Beginning',
    title: 'A Focused Car Wash Start',
    description:
      'GUJAPPA started its journey as a small car wash service operating in approximately 2,500 sq. ft. with a team of five employees.',
    detailTags: ['Approx. 2,500 sq. ft.', '5 Employees', 'Car Wash Origin'],
    image: '/images/gallery-detailing.jpg',
    imageAlt: 'Representative automotive washing and detailing bay',
  },
  {
    id: 'expansion',
    era: 'Expansion',
    phase: 'Business Expansion',
    title: 'Growing Into Fittings & Accessories',
    description:
      'Building on its early foundation, the business expanded into automobile fittings, accessories and related vehicle services.',
    detailTags: ['Automobile Fittings', 'Accessories', 'Related Services'],
    image: '/images/gallery-audio.jpg',
    imageAlt: 'Representative interior automobile fittings and accessory installation',
  },
  {
    id: 'accessories-milestone',
    era: 'Growth',
    phase: 'GUJAPPA ACCESSORIES',
    title: 'Dedicated Customisation Division',
    description:
      'Established its dedicated accessories business and expanded its range of automobile customisation, audio, lighting and interior offerings.',
    detailTags: ['Customisation', 'Audio & Lighting', 'Interior Upgrades'],
    image: '/images/accessories-card.jpg',
    imageAlt: 'Upgraded luxury automotive cockpit and accessories',
  },
  {
    id: 'motors-milestone',
    era: 'Scale',
    phase: 'GUJAPPA MOTORS',
    title: 'Full-Fledged Automotive Service Brand',
    description:
      'Expanded into a comprehensive automotive service brand delivering periodic servicing, multi-brand mechanical repairs and accident restoration.',
    detailTags: ['Multi-Brand Servicing', 'Mechanical Repairs', 'Accident Restoration'],
    image: '/images/motors-card.jpg',
    imageAlt: 'Multi-brand automotive diagnostics and servicing bay',
  },
  {
    id: 'today',
    era: 'Today',
    phase: 'TODAY – GUJAPPA',
    title: 'One Complete Automotive Destination',
    description:
      'A comprehensive automotive business in Pudukkottai bringing together Motors, Accessories, Alignment and Nano Ceramic under one roof.',
    detailTags: ['Motors', 'Accessories', 'Alignment', 'Nano Ceramic'],
    image: '/images/about-workshop.jpg',
    imageAlt: 'Modern multi-brand GUJAPPA automotive facility',
  },
];

/**
 * Infrastructure and scale figures.
 * Confirm final figures and definitions with management before publication.
 */
export const INFRASTRUCTURE_STATS = [
  {
    id: 'employees',
    target: 120,
    suffix: '+',
    label: 'Employees & Experienced Technicians',
    scope: 'GUJAPPA-Wide',
  },
  {
    id: 'customers',
    target: 100000,
    suffix: '+',
    label: 'Customers Served',
    scope: 'GUJAPPA-Wide',
  },
  {
    id: 'monthly-vehicles',
    target: 1500,
    suffix: '+',
    label: 'Average Monthly Vehicles',
    scope: 'Operational Scale',
  },
  {
    id: 'facility-area',
    target: 1,
    prefix: '~',
    suffix: ' Acre',
    label: 'Dedicated Automotive Facility',
    scope: 'Infrastructure',
  },
];

/**
 * Historical awards & membership certificates.
 * Drop real scanned images into public/certificates/ using the exact paths below.
 * Historical awards are NOT presented as current active certifications.
 */
export const RECOGNITIONS = [
  {
    id: 'aiawa-membership',
    title: 'AIAWA Certificate of Membership',
    period: 'Membership Record',
    category: 'Association Membership',
    description:
      'Certificate of membership issued by AIAWA. Confirm current renewal status before describing as an active certification.',
    image: '/certificates/aiawa-certificate.jpg',
    alt: 'AIAWA Certificate of Membership — GUJAPPA',
    filename: 'public/certificates/aiawa-certificate.jpg',
  },
  {
    id: 'mobil-maharaja-2022',
    title: 'Mobil Maharaja 2022',
    period: '2022 Recognition',
    category: 'Historical Award',
    description:
      'Historical recognition presented in 2022. Displayed as a past milestone rather than an ongoing certification.',
    image: '/certificates/mobil-maharaja-2022.jpg',
    alt: 'Mobil Maharaja 2022 Recognition — GUJAPPA',
    filename: 'public/certificates/mobil-maharaja-2022.jpg',
  },
  {
    id: 'exxonmobil-recognition',
    title: 'ExxonMobil Certificate of Recognition',
    period: 'Historical Recognition',
    category: 'Industry Recognition',
    description:
      'Certificate of recognition from ExxonMobil. Original scanned document will appear here once supplied.',
    image: '/certificates/exxonmobil-recognition.jpg',
    alt: 'ExxonMobil Certificate of Recognition — GUJAPPA',
    filename: 'public/certificates/exxonmobil-recognition.jpg',
  },
];

/**
 * Insurance partnership logo drop-in slots.
 * Replace placeholder entries with management-approved, currently active insurers ONLY.
 * Drop approved PNG/SVG logos into public/partners/insurance/.
 */
export const INSURANCE_PARTNER_SLOTS = [
  {
    id: 'ins-1',
    label: 'Approved Insurer Logo 01',
    src: '/partners/insurance/partner-01.png',
  },
  {
    id: 'ins-2',
    label: 'Approved Insurer Logo 02',
    src: '/partners/insurance/partner-02.png',
  },
  {
    id: 'ins-3',
    label: 'Approved Insurer Logo 03',
    src: '/partners/insurance/partner-03.png',
  },
  {
    id: 'ins-4',
    label: 'Approved Insurer Logo 04',
    src: '/partners/insurance/partner-04.png',
  },
  {
    id: 'ins-5',
    label: 'Approved Insurer Logo 05',
    src: '/partners/insurance/partner-05.png',
  },
  {
    id: 'ins-6',
    label: 'Approved Insurer Logo 06',
    src: '/partners/insurance/partner-06.png',
  },
];

export const INSURANCE_SERVICES_LIST = [
  'Accident repair assistance',
  'Insurance claim coordination',
  'Vehicle damage assessment',
  'Tinkering and painting',
  'Repair and restoration',
];

/**
 * Product & accessory brand partnership logo drop-in slots.
 * No dealership or authorised service status is implied without confirmation.
 * Drop supplied logos into public/partners/brands/.
 */
export const PRODUCT_BRAND_SLOTS = [
  {
    id: 'brand-1',
    label: 'Accessory / Product Brand 01',
    src: '/partners/brands/brand-01.png',
  },
  {
    id: 'brand-2',
    label: 'Accessory / Product Brand 02',
    src: '/partners/brands/brand-02.png',
  },
  {
    id: 'brand-3',
    label: 'Accessory / Product Brand 03',
    src: '/partners/brands/brand-03.png',
  },
  {
    id: 'brand-4',
    label: 'Accessory / Product Brand 04',
    src: '/partners/brands/brand-04.png',
  },
  {
    id: 'brand-5',
    label: 'Accessory / Product Brand 05',
    src: '/partners/brands/brand-05.png',
  },
  {
    id: 'brand-6',
    label: 'Accessory / Product Brand 06',
    src: '/partners/brands/brand-06.png',
  },
  {
    id: 'brand-7',
    label: 'Accessory / Product Brand 07',
    src: '/partners/brands/brand-07.png',
  },
  {
    id: 'brand-8',
    label: 'Accessory / Product Brand 08',
    src: '/partners/brands/brand-08.png',
  },
];

/**
 * Doorstep pickup and drop highlight configuration.
 * Set enabled: false if management suspends the offering.
 */
export const DOORSTEP_PICKUP_CONFIG = {
  enabled: true,
  heading: 'YOUR CONVENIENCE. OUR PRIORITY.',
  description:
    'Doorstep vehicle pickup and drop facilities available within the applicable service distance.',
  note: 'Availability, scheduling and applicable service distance are subject to management confirmation.',
};
