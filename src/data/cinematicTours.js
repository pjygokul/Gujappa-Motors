/**
 * Curated drone-style cinematic camera tours for the GUJAPPA Master Campus
 * and every individual 3D business facility.
 *
 * Each stop specifies:
 *   - title, subtitle (business/category label), description
 *   - cameraPosition & cameraTarget (matching verified 3D world coordinates)
 *   - durationMs (how long the shot glides & holds before advancing)
 *   - driftAngle (gentle horizontal orbital drift in radians during the shot)
 *   - driftLift (optional subtle vertical rise/dip during the shot)
 *   - zoneId (optional zone ID to open details on demand)
 *   - facilityTarget (optional unit ID on the Master Map so users can enter it)
 */

export const CINEMATIC_FACILITY_ORDER = [
  'master',
  'accessories-ceramic',
  'motors',
  'alignment',
];

export const CINEMATIC_TOURS = {
  master: [
    {
      id: 'master-establishing',
      eyebrow: 'Campus Aerial Overview',
      title: 'GUJAPPA — Pudukkottai’s Complete Automotive Hub',
      description:
        'Spanning Pudukkottai – Madurai Road from Malaiyeedu Roundabout to TVS Roundabout with four specialised automotive verticals.',
      cameraPosition: [18, 128, 118],
      cameraTarget: [14, 0, -8],
      durationMs: 5200,
      driftAngle: 0.16,
      driftLift: -4,
    },
    {
      id: 'master-malaiyeedu',
      eyebrow: 'Malaiyeedu Approach',
      title: 'Malaiyeedu Roundabout',
      description:
        'Arriving along Pudukkottai – Madurai Road toward the GUJAPPA Wheel Alignment and Accessories wings.',
      cameraPosition: [-14, 34, -46],
      cameraTarget: [-38, 0, -76],
      durationMs: 4600,
      driftAngle: -0.18,
    },
    {
      id: 'master-alignment',
      eyebrow: 'Unit 03 · Wheel Alignment',
      title: 'GUJAPPA Wheel Alignment & Tyres',
      description:
        '3D Wheel Alignment Bay, Wheel Balancing Area, tyre inventory, customer waiting area, office lounge and full-width yard.',
      cameraPosition: [-22, 28, 6],
      cameraTarget: [-56.5, 2, -25],
      durationMs: 5400,
      driftAngle: 0.22,
      facilityTarget: 'alignment',
    },
    {
      id: 'master-accessories',
      eyebrow: 'Units 01 & 04 · Accessories & Ceramic',
      title: 'Accessories, Nano Ceramic & Car Wash',
      description:
        '5-bay Car Fitting, Leather Seat Fitting, Glass Tint, LED Ceramic & PPF Studios, Car Wash Bays and Bike Wing.',
      cameraPosition: [-18, 28, 42],
      cameraTarget: [-56.5, 2, 12],
      durationMs: 5600,
      driftAngle: 0.22,
      facilityTarget: 'accessories-ceramic',
    },
    {
      id: 'master-ram-theatre',
      eyebrow: 'Highway Landmark',
      title: 'Ram Theatre Bus Stop Curve',
      description:
        'Positioned right near Ram Theatre Bus Stop on the Pudukkottai – Madurai Road L-curve for effortless access.',
      cameraPosition: [-6, 20, 62],
      cameraTarget: [-12, 1.5, 32],
      durationMs: 4800,
      driftAngle: -0.18,
    },
    {
      id: 'master-motors',
      eyebrow: 'Unit 02 · Multi-Brand Workshop',
      title: 'GUJAPPA MOTORS',
      description:
        '15-bay Car Service Bay, 10-bay Tinkering Area, enclosed Paint Booth, Spare Inventory, Wash Wing and Delivery Area.',
      cameraPosition: [18, 36, 52],
      cameraTarget: [32, 2, 4],
      durationMs: 5800,
      driftAngle: 0.26,
      facilityTarget: 'motors',
    },
    {
      id: 'master-tvs',
      eyebrow: 'East Landmark',
      title: 'TVS Roundabout Corridor',
      description:
        'Wide four-lane highway approach connecting seamlessly east toward TVS Roundabout and Pudukkottai town.',
      cameraPosition: [74, 34, 68],
      cameraTarget: [108, 0, 32],
      durationMs: 4600,
      driftAngle: -0.16,
    },
  ],

  'accessories-ceramic': [
    {
      id: 'acc-overview',
      eyebrow: 'Units 01 & 04 · Establishing View',
      title: 'Accessories, Nano Ceramic & Car Wash Studio',
      description:
        'Two dedicated wings flanking the Entry Gate along Pudukkottai – Madurai Road.',
      cameraPosition: [4, 58, 48],
      cameraTarget: [2, 0, 2],
      durationMs: 4600,
      driftAngle: 0.16,
    },
    {
      id: 'acc-lounge',
      eyebrow: 'Section 05 · Accessories Wing',
      title: 'Customer Lounge & Accessories',
      description:
        'Welcome reception, display showroom and consultation area directly beside the highway entry.',
      cameraPosition: [26, 12, -2],
      cameraTarget: [15, 1.5, -21],
      durationMs: 4400,
      driftAngle: -0.22,
      zoneId: 'accessories-lounge',
    },
    {
      id: 'acc-office-tint',
      eyebrow: 'Sections 02 – 04 · Upgrades',
      title: 'Office, Stickering & Glass Tint',
      description:
        'Dedicated bays for heat-rejection window films, UV protection tint and custom styling stickers.',
      cameraPosition: [-2, 13, -4],
      cameraTarget: [-12, 1.5, -21],
      durationMs: 4800,
      driftAngle: 0.2,
      zoneId: 'glass-tint',
    },
    {
      id: 'acc-leather',
      eyebrow: 'Section 06 · Interiors',
      title: 'Leather Inventory & Seat Fitting',
      description:
        'Custom seat cover inventory, upholstery preparation and precision interior fitting.',
      cameraPosition: [-8, 12, -2],
      cameraTarget: [-22.5, 1.5, -10],
      durationMs: 4400,
      driftAngle: -0.18,
      zoneId: 'leather-inventory',
    },
    {
      id: 'acc-fitting',
      eyebrow: 'Section 08 · Fitment Wing',
      title: 'Car Fitting Area – 5 Bays',
      description:
        'Audio systems, infotainment screens, lighting upgrades and custom bumper installations.',
      cameraPosition: [-8, 12, 8],
      cameraTarget: [-10.5, 1.2, -7.25],
      durationMs: 4800,
      driftAngle: 0.22,
      zoneId: 'car-fitting-5bay',
    },
    {
      id: 'acc-ceramic-1',
      eyebrow: 'Section 09 · Nano Ceramic',
      title: 'Ceramic & Polishing Studio – Bay 1',
      description:
        'Controlled lighting studio for multi-stage paint correction, polishing and nano ceramic coating.',
      cameraPosition: [5, 10, 6],
      cameraTarget: [3, 1.4, -7.25],
      durationMs: 4800,
      driftAngle: -0.22,
      zoneId: 'ceramic-polishing-1',
    },
    {
      id: 'acc-ceramic-2',
      eyebrow: 'Section 10 · PPF & Graphene',
      title: 'Ceramic & PPF Studio – Bay 2',
      description:
        'Glass-enclosed detailing booth with overhead LED grid for paint protection film and graphene coating.',
      cameraPosition: [21, 10, 4],
      cameraTarget: [15, 1.4, -7.25],
      durationMs: 4800,
      driftAngle: 0.22,
      zoneId: 'ceramic-polishing-2',
    },
    {
      id: 'acc-cleaning-main',
      eyebrow: 'Section 13 · Wash & Cleaning Wing',
      title: 'Car Cleaning Area & 5-Bay Lineup',
      description:
        'Spacious drive-in cleaning courtyard flanked by five dedicated interior and exterior detailing bays.',
      cameraPosition: [18, 18, 28],
      cameraTarget: [6.5, 1.2, 16.5],
      durationMs: 5000,
      driftAngle: -0.2,
      zoneId: 'car-cleaning-main',
    },
    {
      id: 'acc-wash-bays',
      eyebrow: 'Sections 11 – 12 · Wash Wing',
      title: 'Car Wash Area – 4 Bays',
      description:
        'Twin enclosed wash bays for thorough underbody, foam and pressure washing.',
      cameraPosition: [-26, 13, 15],
      cameraTarget: [-14.5, 1.2, 14.5],
      durationMs: 4600,
      driftAngle: 0.2,
      zoneId: 'car-wash-top',
    },
    {
      id: 'acc-bike',
      eyebrow: 'Sections 14 – 16 · Two-Wheeler Wing',
      title: 'Bike Workshop & Accessories Lounge',
      description:
        'Dedicated bike wash, servicing workshop, customer lounge and accessories store along the side frontage.',
      cameraPosition: [-10, 11, 34],
      cameraTarget: [-11, 1.2, 23.5],
      durationMs: 4400,
      driftAngle: -0.18,
      zoneId: 'bike-workshop',
    },
  ],

  motors: [
    {
      id: 'motors-overview',
      eyebrow: 'Unit 02 · Establishing View',
      title: 'GUJAPPA MOTORS Multi-Brand Workshop',
      description:
        '20 mapped zones engineered for routine maintenance, running repairs, bodyshop and accident restoration.',
      cameraPosition: [-12, 54, 52],
      cameraTarget: [0, 0, 1],
      durationMs: 4600,
      driftAngle: 0.18,
    },
    {
      id: 'motors-bridge',
      eyebrow: 'Sections 18 – 19 · Entrance',
      title: 'Bridge Company Entry & Delivery Area',
      description:
        'Seamless customer check-in and finished vehicle handover zone fronting Pudukkottai – Madurai Road.',
      cameraPosition: [18, 13, 42],
      cameraTarget: [6, 1.5, 22],
      durationMs: 4600,
      driftAngle: -0.22,
      zoneId: 'delivery-area',
    },
    {
      id: 'motors-service-bay',
      eyebrow: 'Section 07 · Core Workshop',
      title: 'Car Service Bay – 15 Bays',
      description:
        'Full multi-brand mechanical servicing with two-post lifts, periodic maintenance and diagnostics.',
      cameraPosition: [4, 19, 18],
      cameraTarget: [5.5, 1.4, -4],
      durationMs: 5400,
      driftAngle: 0.28,
      zoneId: 'service-bay',
    },
    {
      id: 'motors-tinkering',
      eyebrow: 'Section 02 · Bodyshop',
      title: 'Tinkering Area – 10 Bays',
      description:
        'Glass-partitioned accident repair, denting, panel replacement and tin work strip along the west wing.',
      cameraPosition: [-8, 14, -12],
      cameraTarget: [-26.5, 1.2, -12.5],
      durationMs: 5000,
      driftAngle: -0.22,
      zoneId: 'tinkering',
    },
    {
      id: 'motors-paint',
      eyebrow: 'Section 03 · Refinishing',
      title: 'Enclosed Paint Booth',
      description:
        'Dust-controlled automotive spray booth for priming, basecoat and factory-grade clearcoat refinishing.',
      cameraPosition: [-6, 11, 8],
      cameraTarget: [-23, 2, 0.5],
      durationMs: 4800,
      driftAngle: 0.22,
      zoneId: 'paint-booth',
    },
    {
      id: 'motors-lounge-office',
      eyebrow: 'Sections 04 – 05 · Operations',
      title: 'Customer Lounge & Service Office',
      description:
        'Comfortable customer waiting lounge, service reception and insurance claim coordination office.',
      cameraPosition: [2, 12, -3],
      cameraTarget: [0, 1.5, -16.5],
      durationMs: 4600,
      driftAngle: -0.18,
      zoneId: 'customer-lounge',
    },
    {
      id: 'motors-spares',
      eyebrow: 'Section 06 · Inventory',
      title: 'Spare Parts Inventory',
      description:
        'Structured multi-rack warehouse supplying genuine parts across all serviced automobile brands.',
      cameraPosition: [22, 14, -2],
      cameraTarget: [20.5, 1.8, -16.5],
      durationMs: 4400,
      driftAngle: 0.2,
      zoneId: 'spare-inventory',
    },
    {
      id: 'motors-cleaning-bay',
      eyebrow: 'Section 09 · East Wing',
      title: 'Car Cleaning Bay & Tech Rest Area',
      description:
        'Dedicated cleaning bay alongside the technicians rest zone ensuring peak workshop turnaround.',
      cameraPosition: [39, 15, 10],
      cameraTarget: [25, 1.2, 3],
      durationMs: 4600,
      driftAngle: -0.2,
      zoneId: 'cleaning-bay',
    },
    {
      id: 'motors-ac-electrical',
      eyebrow: 'Sections 10 – 17 · Specialist Row',
      title: 'A/C, Electricals, Steam Wash & Alloy Wheels',
      description:
        'Glass-separated specialist bays covering wheel repair, diagnostics, A/C service, steam wash and foam wash.',
      cameraPosition: [-8, 12, 29],
      cameraTarget: [-8, 1.2, 12.5],
      durationMs: 5200,
      driftAngle: 0.2,
      zoneId: 'ac-electrical-area',
    },
    {
      id: 'motors-yard',
      eyebrow: 'Section 01 · Rear Staging',
      title: 'Full-Width Rear Yard',
      description:
        'Expansive rear holding yard supporting vehicle intake, staging and smooth workshop flow.',
      cameraPosition: [2, 24, 0],
      cameraTarget: [0, 0.5, -26],
      durationMs: 4400,
      driftAngle: -0.18,
      zoneId: 'yard',
    },
  ],

  alignment: [
    {
      id: 'align-overview',
      eyebrow: 'Unit 03 · Establishing View',
      title: 'GUJAPPA Wheel Alignment & Tyre Solutions',
      description:
        'Precision 3D alignment bays, waiting zones, tyre inventory and lounge along Pudukkottai – Madurai Road.',
      cameraPosition: [4, 42, 36],
      cameraTarget: [2, 0, 0],
      durationMs: 4600,
      driftAngle: 0.18,
    },
    {
      id: 'align-waiting',
      eyebrow: 'Sections 05 – 06 · Highway Frontage',
      title: 'Car Waiting Areas',
      description:
        'Direct roll-in frontage welcoming vehicles off Pudukkottai – Madurai Road for fast alignment intake.',
      cameraPosition: [28, 13, 6],
      cameraTarget: [14.5, 1.2, -4],
      durationMs: 4600,
      driftAngle: -0.22,
      zoneId: 'car-waiting-north',
    },
    {
      id: 'align-bay-1',
      eyebrow: 'Section 03 · Laser Precision',
      title: '3D Wheel Alignment Bay',
      description:
        'Flush scissor lift equipped with 3D optical wheel targets for accurate camber, caster and toe calibration.',
      cameraPosition: [-0.5, 11, 5],
      cameraTarget: [-0.5, 1.3, -10],
      durationMs: 4800,
      driftAngle: 0.24,
      zoneId: 'alignment-bay-1',
    },
    {
      id: 'align-bay-2',
      eyebrow: 'Section 04 · Wheel Balancing',
      title: 'Wheel Balancing Area',
      description:
        'Dedicated computerised wheel balancing machines handling dynamic weight calibration, tyre checks and smooth ride setup.',
      cameraPosition: [-0.5, 11, 16],
      cameraTarget: [-0.5, 1.3, 2],
      durationMs: 4800,
      driftAngle: -0.24,
      zoneId: 'alignment-bay-2',
    },
    {
      id: 'align-tyres',
      eyebrow: 'Section 01 · Tyre Store',
      title: 'Tyre Inventory',
      description:
        'Multi-tier tyre racks featuring passenger and SUV sizes across Bridgestone, Goodyear and Continental.',
      cameraPosition: [-2, 13, 2],
      cameraTarget: [-15, 1.6, -10],
      durationMs: 4600,
      driftAngle: 0.2,
      zoneId: 'tyre-inventory',
    },
    {
      id: 'align-lounge',
      eyebrow: 'Section 02 · Customer Care',
      title: 'Office & Customer Lounge',
      description:
        'Glass-fronted consultation lounge for alignment printouts, tyre advice and comfortable waiting.',
      cameraPosition: [-2, 12, 14],
      cameraTarget: [-15, 1.4, 2],
      durationMs: 4400,
      driftAngle: -0.2,
      zoneId: 'alignment-office-lounge',
    },
    {
      id: 'align-yard',
      eyebrow: 'Section 07 · Staging',
      title: 'Full-Width Yard',
      description:
        'Open front apron providing smooth maneuvering space for SUVs, sedans and commercial vehicles.',
      cameraPosition: [2, 18, 28],
      cameraTarget: [0, 0.8, 12],
      durationMs: 4400,
      driftAngle: 0.16,
      zoneId: 'alignment-yard',
    },
  ],
};
