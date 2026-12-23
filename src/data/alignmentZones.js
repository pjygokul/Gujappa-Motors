/**
 * Blueprint-aligned spatial & metadata config for the
 * GUJAPPA WHEEL ALIGNMENT 3D Facility along Pudukkottai – Madurai Road.
 *
 * Coordinate system (1 unit ≈ 1 meter, proportional to blueprint):
 *   West  (-X) = Tyre Inventory (North) & Office/Customer Lounge (South)
 *   Mid        = Alignment Bay 1 (North) & Alignment Bay 2 (South)
 *   East  (+X) = Car Waiting Area → Pudukkottai – Madurai Road
 *   South (+Z) = Yard (full width)
 */

export const ALIGNMENT_CONFIG = {
  title: 'GUJAPPA WHEEL ALIGNMENT — 3D Facility',
  bounds: { minX: -21, maxX: 30, minZ: -16, maxZ: 16 },
  defaultCamera: {
    position: [2, 46, 38],
    target: [2, 0, 0],
  },
  walkthroughStart: {
    position: [14.5, 1.75, 12],
    yaw: Math.PI * 0.25, // Looking North-West across Car Waiting toward Alignment Bays
  },
};

export const ALIGNMENT_GROUPS = [
  { id: 'all', label: 'All Zones' },
  { id: 'alignment', label: 'Alignment & Balancing' },
  { id: 'tyres', label: 'Tyres & Ops' },
  { id: 'waiting', label: 'Waiting & Yard' },
];

export const ALIGNMENT_ZONES = [
  {
    id: 'tyre-inventory',
    number: '01',
    name: 'Tyre Inventory',
    shortName: 'Tyre Inventory',
    group: 'tyres',
    center: [-15, 0, -10],
    size: [14, 12],
    color: '#CBD5E1',
    cameraPosition: [-3, 14, 2],
    cameraTarget: [-15, 1.6, -10],
    labelY: 4.8,
    description:
      'Dedicated Tyre Inventory room housing structured racks for passenger and SUV tyres across Bridgestone, Goodyear and Continental (availability subject to confirmation).',
    services: ['Tyre sales stock', 'Passenger & SUV tyre sizing', 'Bridgestone, Goodyear & Continental'],
    mediaFolder: '/media/tyre-inventory/',
    photos: [{ src: '/media/tyre-inventory/photo-1.jpg', caption: 'Tyre Inventory Racks (Placeholder)' }],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
  {
    id: 'alignment-office-lounge',
    number: '02',
    name: 'Office and Customer Lounge',
    shortName: 'Office & Lounge',
    group: 'tyres',
    center: [-15, 0, 2],
    size: [14, 12],
    color: '#F1F5F9',
    cameraPosition: [-3, 13, 14],
    cameraTarget: [-15, 1.4, 2],
    labelY: 4.8,
    description:
      'Glass-fronted Office and Customer Lounge positioned directly below Tyre Inventory for billing, alignment reports and comfortable waiting.',
    services: ['Alignment report consultation', 'Billing & tyre selection', 'Customer waiting lounge'],
    mediaFolder: '/media/alignment-lounge/',
    photos: [{ src: '/media/alignment-lounge/photo-1.jpg', caption: 'Office & Customer Lounge (Placeholder)' }],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
  {
    id: 'alignment-bay-1',
    number: '03',
    name: '3D Wheel Alignment Bay',
    shortName: '3D Alignment Bay',
    group: 'alignment',
    center: [-0.5, 0, -10],
    size: [15, 12],
    color: '#DBEAFE',
    cameraPosition: [-0.5, 12, 4],
    cameraTarget: [-0.5, 1.3, -10],
    labelY: 5.0,
    description:
      'Computerised 3D wheel alignment bay equipped with a flush scissor rack, precision wheel target sensors and calibration console.',
    services: ['3D wheel alignment', 'Camber, caster & toe calibration', 'Alignment inspection'],
    mediaFolder: '/media/alignment-bay-1/',
    photos: [{ src: '/media/alignment-bay-1/photo-1.jpg', caption: '3D Wheel Alignment Bay (Placeholder)' }],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
  {
    id: 'alignment-bay-2',
    number: '04',
    name: 'Wheel Balancing Area',
    shortName: 'Wheel Balancing',
    group: 'alignment',
    center: [-0.5, 0, 2],
    size: [15, 12],
    color: '#BFDBFE',
    cameraPosition: [-0.5, 12, 16],
    cameraTarget: [-0.5, 1.3, 2],
    labelY: 5.0,
    description:
      'Dedicated wheel balancing and tyre service bay equipped with computerised balancing machines for smooth, vibration-free driving.',
    services: ['Computerised wheel balancing', 'Dynamic & static weight calibration', 'Tyre & steering inspection'],
    mediaFolder: '/media/alignment-bay-2/',
    photos: [{ src: '/media/alignment-bay-2/photo-1.jpg', caption: 'Wheel Balancing Area (Placeholder)' }],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
  {
    id: 'car-waiting-north',
    number: '05',
    name: 'Car Waiting Area 1',
    shortName: 'Waiting Area 1',
    group: 'waiting',
    center: [14.5, 0, -10],
    size: [15, 12],
    color: '#E2E8F0',
    cameraPosition: [26, 13, 0],
    cameraTarget: [14.5, 1.2, -10],
    labelY: 4.4,
    description:
      'Organized waiting bays positioned alongside the Alignment & Balancing bays and facing Pudukkottai – Madurai Road.',
    services: ['Pre-alignment intake bays', 'Organized queue staging'],
    mediaFolder: '/media/alignment-waiting/',
    photos: [{ src: '/media/alignment-waiting/photo-1.jpg', caption: 'Car Waiting Area (Placeholder)' }],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
  {
    id: 'car-waiting-south',
    number: '06',
    name: 'Car Waiting Area 2',
    shortName: 'Waiting Area 2',
    group: 'waiting',
    center: [14.5, 0, 2],
    size: [15, 12],
    color: '#E2E8F0',
    cameraPosition: [26, 13, 12],
    cameraTarget: [14.5, 1.2, 2],
    labelY: 4.4,
    description:
      'Waiting bays directly connecting the Car Waiting zone with the open Yard and Pudukkottai – Madurai Road.',
    services: ['Post-service staging', 'Easy road exit'],
    mediaFolder: '/media/alignment-waiting/',
    photos: [{ src: '/media/alignment-waiting/photo-2.jpg', caption: 'Waiting Bays (Placeholder)' }],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
  {
    id: 'alignment-yard',
    number: '07',
    name: 'Yard',
    shortName: 'Yard',
    group: 'waiting',
    center: [0, 0, 12],
    size: [44, 8],
    color: '#CBD5E1',
    cameraPosition: [0, 18, 29],
    cameraTarget: [0, 0.8, 12],
    labelY: 3.4,
    description:
      'Full-width open Yard giving vehicles ample turning radius and staging space before entering the Alignment & Balancing bays.',
    services: ['Open vehicle turning yard', 'Customer entry & exit apron'],
    mediaFolder: '/media/alignment-yard/',
    photos: [{ src: '/media/alignment-yard/photo-1.jpg', caption: 'Alignment Yard (Placeholder)' }],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
  {
    id: 'alignment-road',
    number: '08',
    name: 'Pudukkottai – Madurai Road',
    shortName: 'Madurai Road',
    group: 'waiting',
    center: [27.5, 0, 0],
    size: [8, 48],
    color: '#334155',
    cameraPosition: [44, 18, 0],
    cameraTarget: [27.5, 0, 0],
    labelY: 2.6,
    description:
      'Direct frontage along Pudukkottai – Madurai Road giving easy highway access to GUJAPPA WHEEL ALIGNMENT.',
    services: ['Direct highway frontage', 'Wide vehicle approach'],
    mediaFolder: '/media/road/',
    photos: [],
    videos: [],
    branch: 'GUJAPPA WHEEL ALIGNMENT',
  },
];

export const ALIGNMENT_WALKTHROUGH_OBSTACLES = [
  { minX: -22.2, maxX: -8.0, minZ: -16.2, maxZ: -4.0 }, // Tyre Inventory
  { minX: -22.2, maxX: -8.0, minZ: -4.0, maxZ: 8.2 }, // Office & Customer Lounge
];
