/**
 * Central configuration for GUJAPPA brand highlights and the four business verticals.
 * NOTE: Figures, experience durations, tie-ups, and dealership references remain
 * editable and are subject to final management confirmation prior to launch.
 */

export const BRAND_HIGHLIGHTS = {
  positioning: "Pudukkottai's Identity",
  heroHeading: "PUDUKKOTTAI'S IDENTITY.",
  brandName: 'GUJAPPA',
  supportingHeading: 'THE COMPLETE AUTOMOTIVE DESTINATION.',
  mainTagline: 'Everything Your Car Needs. All Under One Roof.',
  supportingStatement: 'One Destination. Complete Automotive Solutions.',
  heroDescription:
    'From complete car servicing and accident repairs to premium accessories, precision wheel alignment and advanced vehicle protection, GUJAPPA brings every automotive solution together under one roof.',
  // Proposed marketing statement requiring management approval before publication
  proposedHubStatement: "Pudukkottai's one and only car workshop hub",
};

/**
 * GUJAPPA-wide and branch-specific statistics.
 * Keep 120+ and 100,000+ strictly attributed as GUJAPPA-wide figures.
 */
export const GROUP_STATS = [
  {
    id: 'technicians',
    value: 120,
    suffix: '+',
    label: 'Experienced Technicians',
    scope: 'GUJAPPA-Wide',
  },
  {
    id: 'customers',
    value: 100000,
    suffix: '+',
    label: 'Happy Customers',
    scope: 'GUJAPPA-Wide',
  },
];

export const BRANCH_EXPERIENCE_STATS = [
  {
    id: 'motors-exp',
    value: 10,
    suffix: '+ Yrs',
    label: 'Automotive Service Experience',
    scope: 'GUJAPPA MOTORS',
    route: '/motors',
  },
  {
    id: 'accessories-exp',
    value: 20,
    suffix: '+ Yrs',
    label: 'Accessories & Customisation Experience',
    scope: 'GUJAPPA ACCESSORIES',
    route: '/accessories',
  },
  {
    id: 'ceramic-exp',
    value: 7,
    suffix: '+ Yrs',
    label: 'Automotive Protection Experience',
    scope: 'GUJAPPA NANO CERAMIC',
    route: '/nano-ceramic',
  },
];

export const BUSINESS_VERTICALS = [
  {
    id: 'accessories',
    number: '01',
    name: 'GUJAPPA ACCESSORIES',
    shortName: 'Accessories',
    route: '/accessories',
    experience: '20+ Years Experience',
    experienceLong: '20+ Years in the Automotive Accessories Field',
    tagline: 'Upgrade Your Drive. Enhance Your Experience.',
    supportingTagline: 'Curated Upgrades. Clean Fitment.',
    subtitle: 'Accessories & Vehicle Customisation',
    cardDescription:
      'Complete range of audio, lighting, exterior styling, horns, window films, interior, safety and utility accessories.',
    heroHeading: 'UPGRADE YOUR DRIVE. ENHANCE YOUR EXPERIENCE.',
    heroDescription:
      'Discover a wide range of automotive accessories, premium upgrades and customisation solutions designed to enhance your vehicle’s comfort, appearance and driving experience.',
    cardImage: '/images/accessories-card.jpg',
    heroImage: '/images/accessories-hero.jpg',
    imageAlt: 'Upgraded luxury SUV interior featuring infotainment screen, leather seating and ambient trim',
    accentLabel: 'Accessories & Customisation',
    ctaHeading: 'Make your car unique.',
    ctaLabel: 'Enquire About Accessories',
    highlights: [
      'Extra fittings & practical vehicle upgrades',
      'Lighting, car audio & touchscreen infotainment',
      'Exterior customisation, bumpers & stickering',
      'Premium leather seat covers, horns & cooling films',
    ],
  },
  {
    id: 'motors',
    number: '02',
    name: 'GUJAPPA MOTORS',
    shortName: 'Motors',
    route: '/motors',
    logo: '/logos/gujappa-motors-logo.png',
    experience: '10+ Years Experience',
    experienceLong: '10+ Years in the Automotive Field',
    tagline: 'Complete Car Care. From Start to Finish.',
    supportingTagline: 'Every Brand. Every Repair. Every Drive.',
    subtitle: 'Complete Car Servicing & Accident Repairs',
    cardDescription:
      'Complete car servicing and accident repairs, including paid service, running repairs, tin work and painting.',
    heroHeading: 'COMPLETE CAR CARE. FROM START TO FINISH.',
    heroDescription:
      'GUJAPPA MOTORS provides comprehensive multi-brand automotive services, covering routine maintenance, running repairs and complete accident restoration, including bodywork and painting.',
    cardImage: '/images/motors-card.jpg',
    heroImage: '/images/motors-hero.jpg',
    imageAlt: 'Technician inspecting a modern vehicle engine bay inside the GUJAPPA Motors service bay',
    accentLabel: 'Servicing, Repairs & Bodyshop',
    ctaHeading: 'Need a service or accident repair?',
    ctaLabel: 'Enquire on WhatsApp',
    highlights: [
      'Paid service & periodic preventive maintenance',
      'Comprehensive multi-brand running repairs',
      'Accident restoration, tin work & painting',
      'Insurance claim assistance through company tie-ups',
    ],
  },
  {
    id: 'alignment',
    number: '03',
    name: 'GUJAPPA WHEEL ALIGNMENT',
    shortName: 'Wheel Alignment',
    route: '/alignment',
    experience: null,
    experienceLong: null,
    tagline: 'Precision That Keeps You Moving.',
    supportingTagline: '3D Wheel Alignment & Tyre Solutions.',
    subtitle: '3D Wheel Alignment & Tyre Solutions',
    cardDescription:
      '3D wheel alignment and tyre solutions featuring alignment inspection, tyre sales and tyre-related services.',
    heroHeading: 'PRECISION THAT KEEPS YOU MOVING.',
    heroDescription:
      'GUJAPPA WHEEL ALIGNMENT provides professional 3D wheel alignment services and tyre solutions to help customers maintain proper vehicle alignment and driving performance.',
    cardImage: '/images/alignment-card.jpg',
    heroImage: '/images/alignment-hero.jpg',
    imageAlt: 'Modern sedan positioned on a 3D laser wheel alignment rack with precision alloy wheel targets',
    accentLabel: 'Alignment & Tyres',
    ctaHeading: 'Get your wheels aligned.',
    ctaLabel: 'Enquire on WhatsApp',
    highlights: [
      'Precision 3D wheel alignment calibration',
      'Thorough wheel alignment inspection',
      'Tyre sales across leading tyre brands',
      'Dedicated tyre-related support services',
    ],
  },
  {
    id: 'nano-ceramic',
    number: '04',
    name: 'GUJAPPA NANO CERAMIC',
    shortName: 'Nano Ceramic',
    route: '/nano-ceramic',
    experience: '7+ Years Experience',
    experienceLong: '7+ Years in the Automotive Protection Field',
    tagline: 'Advanced Protection. Premium Finish.',
    supportingTagline: 'Ceramic, PPF & Graphene Surface Care.',
    subtitle: 'Ceramic Coating, PPF & Graphene Protection',
    cardDescription:
      'Ceramic coating, PPF and graphene protection solutions tailored for gloss depth and surface defence.',
    heroHeading: 'ADVANCED PROTECTION. PREMIUM FINISH.',
    heroDescription:
      'Protect your vehicle and enhance its appearance with specialised automotive surface protection and detailing solutions at GUJAPPA NANO CERAMIC.',
    cardImage: '/images/nano-ceramic-card.jpg',
    heroImage: '/images/nano-ceramic-hero.jpg',
    imageAlt: 'Mirror-gloss midnight navy car hood with hydrophobic nano ceramic coating finish under studio LED lights',
    accentLabel: 'Surface Protection & Detailing',
    ctaHeading: 'Give your car the protection it deserves.',
    ctaLabel: 'Enquire About Coating',
    highlights: [
      'Specialised nano ceramic coating solutions',
      'Paint protection film (PPF) coating installation',
      'Graphene-based exterior coating options',
      'Polishing, exterior detailing & finish inspection',
    ],
  },
];

export function getBusinessById(id) {
  return BUSINESS_VERTICALS.find((item) => item.id === id);
}
