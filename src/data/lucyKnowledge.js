/**
 * Grounded Knowledge Base & Deterministic Response Engine for LUCY —
 * GUJAPPA's website assistant.
 *
 * - Uses STRICT word-boundary matching (never substring traps like "audi" inside "audio").
 * - Handles focused sub-topics (audio/speakers, lighting, horns, window films,
 *   bumpers, insurance, pickup/drop, tyres) AND compound location+phone queries.
 * - Strictly grounded in GUJAPPA's central data files; never guesses prices,
 *   stock, bookings, insurer names, or off-topic answers — escalates to +91 95970 30494.
 */

import { BUSINESS_VERTICALS } from './businesses';
import {
  MOTORS_CATEGORIES,
  SUPPORTED_CAR_BRANDS,
  ACCESSORIES_CATEGORIES,
  ACCESSORY_BRAND_GROUPS,
  ALIGNMENT_SERVICES,
  TYRE_BRANDS,
  NANO_CERAMIC_SOLUTIONS,
  INSURANCE_ASSISTANCE_ITEMS,
} from './services';
import { RECOGNITIONS } from './history';
import { CONTACT_CONFIG, BRANCH_CONTACTS, buildLucyWhatsAppUrl } from './contact';

const featuredBrands = SUPPORTED_CAR_BRANDS.filter((b) => !b.isOther)
  .map((b) => b.name)
  .join(', ');

const getAccCategory = (id) => ACCESSORIES_CATEGORIES.find((c) => c.id === id);
const getAccBrandGroup = (id) => ACCESSORY_BRAND_GROUPS.find((g) => g.id === id);

const accessoryBrandsFlat = ACCESSORY_BRAND_GROUPS.map(
  (g) => `${g.title}: ${g.brands.join(', ')}`
);

const tyreBrandNames = TYRE_BRANDS.map((t) => t.name).join(', ');
const recognitionNames = RECOGNITIONS.map((r) => r.title).join(', ');

export const LUCY_TRAINING_SUMMARY = [
  'GUJAPPA’s 4 business verticals (Accessories, Motors, Wheel Alignment, Nano Ceramic)',
  'Detailed service categories, accessory lines & featured product brands',
  '17+ supported car brands (+ other brand vehicles)',
  'Official phone numbers, Ram Theatre Bus Stop location & operating hours',
  'Company journey since 2006, scale overview & recognitions',
  '3D Virtual Workshop, First-Person Walkthrough & Cinematic Mode',
];

export const LUCY_QUICK_PROMPTS = [
  { label: 'What are you trained on?', query: 'What data was used to train you?' },
  { label: 'Opening Hours', query: 'What are your opening hours?' },
  { label: 'Our 4 Businesses', query: 'What does Gujappa do?' },
  { label: 'Motors Services', query: 'What services are in Gujappa Motors?' },
  { label: 'Audio & Speakers', query: 'What audio upgrades and speaker brands do you offer?' },
  { label: 'Car Brands', query: 'Which car brands do you service?' },
  { label: 'Location & Phone', query: 'Where is Gujappa located and phone numbers?' },
];

/**
 * Queries containing these terms require live human confirmation (pricing,
 * availability, appointment slots, complaints, or unrelated topics) and
 * MUST escalate straight to WhatsApp +91 95970 30494.
 */
const ESCALATION_TRIGGERS = [
  'price',
  'prices',
  'cost',
  'rate',
  'rates',
  'quote',
  'quotation',
  'estimate',
  'charge',
  'charges',
  'fee',
  'fees',
  'discount',
  'offer',
  'offers',
  'rupee',
  'rupees',
  'rs',
  'inr',
  'how much',
  'expensive',
  'cheap',
  'book',
  'booking',
  'appointment',
  'slot',
  'slots',
  'available today',
  'in stock',
  'ready stock',
  'how long',
  'delivery time',
  'eta',
  'warranty years',
  'claim status',
  'my car',
  'complaint',
  'refund',
  'cancel',
  'job',
  'vacancy',
  'hiring',
  'salary',
  'career',
  'weather',
  'news',
  'cricket',
  'movie',
  'song',
  'recipe',
  'joke',
  'president',
  'prime minister',
  'translate',
  'python',
  'javascript',
  'math',
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWholeTerm(text, term) {
  return new RegExp(`\\b${escapeRegex(term)}\\b`, 'i').test(text);
}

function buildFallbackResponse(rawQuery) {
  return {
    type: 'fallback',
    text:
      `I don't have confirmed information on that yet. I am only trained on GUJAPPA's verified website data, so I won't guess or give you wrong details.\n\n` +
      `Please forward your question straight to our team on WhatsApp (**${CONTACT_CONFIG.lucyWhatsAppDisplay}**) and they will assist you directly!`,
    whatsappUrl: buildLucyWhatsAppUrl(rawQuery),
    whatsappLabel: `Forward to WhatsApp (${CONTACT_CONFIG.lucyWhatsAppDisplay})`,
    links: [{ label: 'View Contact Page', to: '/contact' }],
  };
}

const LOCATION_BLOCK =
  `**Location:** ${CONTACT_CONFIG.locationFull}\n` +
  `Right near **Ram Theatre Bus Stop** along Pudukkottai – Madurai Road, between **Malaiyeedu Roundabout** and **TVS Roundabout**.`;

const PHONE_BLOCK =
  `**Official Phone Numbers:**\n` +
  BRANCH_CONTACTS.map(
    (b) => `• **${b.label}:** ${b.phones.map((p) => p.display).join(', ')}`
  ).join('\n') +
  `\n• **Lucy Escalation WhatsApp:** ${CONTACT_CONFIG.lucyWhatsAppDisplay}`;

const INTENTS = [
  {
    id: 'training',
    priority: 10,
    phrases: [
      'trained on',
      'how are you trained',
      'what are you trained',
      'training data',
      'ai model',
      'which model',
      'what model',
      'who built you',
      'what do you know',
      'knowledge base',
      'how do you work',
      'what can you answer',
      'what can you tell',
      'source of your info',
      'data used',
      'used to train',
    ],
    keywords: ['train', 'trained', 'training', 'model', 'dataset', 'knowledge', 'llm', 'gpt', 'gemini'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `I’m **Lucy**, GUJAPPA’s grounded website assistant.\n\n` +
        `Instead of pulling random answers from the internet, I am trained strictly on **GUJAPPA’s curated business knowledge base**:\n` +
        LUCY_TRAINING_SUMMARY.map((item) => `• ${item}`).join('\n') +
        `\n\nIf you ask anything outside this (like exact pricing, part stock, booking slots, or unrelated topics), I will never guess — I’ll forward your question straight to our team on WhatsApp (**${CONTACT_CONFIG.lucyWhatsAppDisplay}**).`,
      links: [{ label: 'Explore All Businesses', to: '/businesses' }],
    }),
  },
  // Specific Accessories sub-topics (checked with higher priority than generic overview)
  {
    id: 'audio-speakers',
    priority: 9,
    phrases: [
      'audio upgrade',
      'audio upgrades',
      'car audio',
      'sound system',
      'speaker brand',
      'speaker brands',
      'brands speakers',
      'brand speakers',
      'music system',
      'android music',
      'touchscreen infotainment',
      'reverse camera',
      'parking display',
      'harman kardon',
    ],
    keywords: [
      'audio',
      'speaker',
      'speakers',
      'subwoofer',
      'subwoofers',
      'amplifier',
      'amplifiers',
      'tweeter',
      'tweeters',
      'infotainment',
      'stereo',
      'sound',
      'jbl',
      'sony',
      'pioneer',
      'blaupunkt',
      'alpine',
      'kenwood',
      'infinity',
    ],
    minScore: 2,
    respond: () => {
      const cat = getAccCategory('car-audio-entertainment');
      const brands = getAccBrandGroup('audio-entertainment');
      return {
        type: 'info',
        text:
          `**Car Audio & Entertainment — GUJAPPA ACCESSORIES**\n` +
          cat.items.map((item) => `• ${item}`).join('\n') +
          `\n\n**Featured Audio & Speaker Brands:**\n${brands.brands.join(', ')}\n` +
          `*Brand availability and product selection may vary.*\n\n` +
          `Phone: +91 94426 25058, +91 94877 85058 · Sun: 9:00 AM – 2:00 PM`,
        links: [
          { label: 'View Accessories Page', to: '/accessories' },
          { label: '3D Accessories Studio', to: '/virtual-workshop?facility=accessories-ceramic' },
        ],
      };
    },
  },
  {
    id: 'lighting',
    priority: 8,
    phrases: ['led headlight', 'projector headlight', 'fog lamp', 'ambient lighting', 'drl light', 'tail lamp', 'off road light', 'lighting upgrade'],
    keywords: ['lighting', 'light', 'lights', 'led', 'headlight', 'headlights', 'fog', 'drl', 'philips', 'osram', 'toreto'],
    minScore: 2,
    respond: () => {
      const cat = getAccCategory('automotive-lighting');
      const brands = getAccBrandGroup('lights-led');
      return {
        type: 'info',
        text:
          `**Automotive Lighting — GUJAPPA ACCESSORIES**\n` +
          cat.items.map((item) => `• ${item}`).join('\n') +
          `\n\n**Featured Lighting Brands:**\n${brands.brands.join(', ')}\n` +
          `*Brand availability may vary.*\n\n` +
          `Phone: +91 94426 25058, +91 94877 85058`,
        links: [{ label: 'View Accessories Page', to: '/accessories' }],
      };
    },
  },
  {
    id: 'window-films',
    priority: 8,
    phrases: ['window film', 'window films', 'glass tint', 'sun control', 'cooling film', 'cooling films', 'uv protection', 'heat rejection'],
    keywords: ['tint', 'tinting', 'film', 'films', '3m', 'garware', 'llumar', 'blackpunk'],
    minScore: 2,
    respond: () => {
      const cat = getAccCategory('window-films-protection');
      const brands = getAccBrandGroup('cooling-films');
      return {
        type: 'info',
        text:
          `**Window Films & Glass Tint — GUJAPPA ACCESSORIES**\n` +
          cat.items.map((item) => `• ${item}`).join('\n') +
          `\n\n**Featured Cooling Film Brands:**\n${brands.brands.join(', ')}\n` +
          `*Brand availability may vary.*\n\n` +
          `Phone: +91 94426 25058, +91 94877 85058`,
        links: [{ label: 'View Accessories Page', to: '/accessories' }],
      };
    },
  },
  {
    id: 'horns',
    priority: 8,
    phrases: ['car horn', 'car horns', 'dual tone', 'air horn', 'wiring harness'],
    keywords: ['horn', 'horns', 'roots', 'minda'],
    minScore: 2,
    respond: () => {
      const cat = getAccCategory('car-horns-electrical');
      const brands = getAccBrandGroup('car-horns');
      return {
        type: 'info',
        text:
          `**Car Horns & Electrical — GUJAPPA ACCESSORIES**\n` +
          (cat?.items || []).map((item) => `• ${item}`).join('\n') +
          `\n\n**Featured Horn Brands:**\n${(brands?.brands || []).join(', ')}\n\n` +
          `Phone: +91 94426 25058, +91 94877 85058`,
        links: [{ label: 'View Accessories Page', to: '/accessories' }],
      };
    },
  },
  {
    id: 'bumpers-styling',
    priority: 8,
    phrases: ['body kit', 'body kits', 'bumper guard', 'roof rail', 'door visor', 'rain guard', 'side skirt', 'chrome accessories'],
    keywords: ['bumper', 'bumpers', 'spoiler', 'spoilers', 'visor', 'ctrack', 'stickering', 'sticker', 'stickers'],
    minScore: 2,
    respond: () => {
      const cat = getAccCategory('exterior-styling-body');
      const brands = getAccBrandGroup('bumpers-body-kits');
      return {
        type: 'info',
        text:
          `**Exterior Styling & Body Accessories — GUJAPPA ACCESSORIES**\n` +
          (cat?.items || []).map((item) => `• ${item}`).join('\n') +
          `\n\n**Featured Bumper & Body Kit Brands:**\n${(brands?.brands || []).join(', ')}\n\n` +
          `Phone: +91 94426 25058, +91 94877 85058`,
        links: [{ label: 'View Accessories Page', to: '/accessories' }],
      };
    },
  },
  {
    id: 'insurance',
    priority: 9,
    phrases: ['insurance claim', 'insurance assistance', 'claim assistance', 'insurance tie up', 'insurance company', 'insurance companies', 'which insurance', 'accident insurance'],
    keywords: ['insurance', 'claim', 'claims', 'insurer', 'insurers', 'cashless'],
    minScore: 2,
    respond: (rawQuery) => ({
      type: 'info',
      text:
        `**Insurance Claim Assistance — GUJAPPA MOTORS**\n` +
        INSURANCE_ASSISTANCE_ITEMS.map((item) => `• ${item}`).join('\n') +
        `\n\n*Specific active insurance company names are not listed on the website until confirmed by management. For exact insurer tie-up confirmation, please contact GUJAPPA MOTORS (+91 76396 85777) or WhatsApp us below.*`,
      whatsappUrl: buildLucyWhatsAppUrl(rawQuery),
      whatsappLabel: `Confirm Insurer on WhatsApp (${CONTACT_CONFIG.lucyWhatsAppDisplay})`,
      links: [{ label: 'GUJAPPA MOTORS Page', to: '/motors' }],
    }),
  },
  {
    id: 'pickup',
    priority: 8,
    phrases: ['pickup and drop', 'pick up and drop', 'doorstep pickup', 'home pickup', 'car pickup'],
    keywords: ['pickup', 'doorstep', 'drop'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**Doorstep Pickup & Drop — GUJAPPA MOTORS**\n` +
        `Doorstep vehicle pickup and drop facilities are available within the applicable service distance *(subject to management confirmation & slot availability)*.\n\n` +
        `Please call **+91 76396 85777** or **+91 76395 89777** to confirm availability for your area.`,
      links: [{ label: 'GUJAPPA MOTORS Page', to: '/motors' }],
    }),
  },
  {
    id: 'hours',
    priority: 7,
    phrases: [
      'opening hours',
      'working hours',
      'business hours',
      'open today',
      'open on sunday',
      'closed on sunday',
      'sunday timing',
      'what time',
      'closing time',
      'opening time',
    ],
    keywords: ['hour', 'hours', 'timing', 'timings', 'open', 'close', 'closed', 'sunday', 'monday', 'saturday', 'schedule'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**GUJAPPA Operating Hours:**\n` +
        `• **Monday – Saturday:** 9:00 AM – 7:00 PM *(All Businesses)*\n` +
        `• **Sunday:** 9:00 AM – 2:00 PM\n` +
        `• **GUJAPPA MOTORS:** Closed on Sunday`,
      links: [{ label: 'Contact Details', to: '/contact' }],
    }),
  },
  {
    id: 'location',
    priority: 6,
    phrases: [
      'where is gujappa',
      'ram theatre',
      'madurai road',
      'malaiyeedu',
      'tvs roundabout',
      'google map',
      'how to reach',
      'where are you located',
    ],
    keywords: ['where', 'location', 'located', 'address', 'landmark', 'map', 'maps', 'direction', 'directions', 'pudukkottai', 'theatre', 'roundabout'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text: LOCATION_BLOCK,
      links: [
        { label: 'View Master 3D Campus Map', to: '/virtual-workshop?facility=master' },
        { label: 'Contact Page', to: '/contact' },
      ],
      externalLink: { label: 'Open in Google Maps', href: CONTACT_CONFIG.googleMapsUrl },
    }),
  },
  {
    id: 'contact',
    priority: 6,
    phrases: [
      'phone number',
      'phone numbers',
      'contact number',
      'contact numbers',
      'mobile number',
      'whatsapp number',
      'how to contact',
      'contact details',
      'reach you',
    ],
    keywords: ['phone', 'phones', 'number', 'numbers', 'call', 'contact', 'whatsapp', 'mobile', 'tel'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text: PHONE_BLOCK,
      links: [{ label: 'Go to Contact Page', to: '/contact' }],
    }),
  },
  {
    id: 'businesses',
    priority: 6,
    phrases: [
      'what they do',
      'what do they do',
      'what do you do',
      'what you do',
      'what does gujappa do',
      'what businesses',
      'all businesses',
      'four businesses',
      '4 businesses',
      'what services',
      'services offered',
      'all services',
    ],
    keywords: ['business', 'businesses', 'vertical', 'verticals', 'division', 'divisions', 'branch', 'branches', 'units', 'overview'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `GUJAPPA brings **4 specialised automotive businesses** together in Pudukkottai:\n` +
        BUSINESS_VERTICALS.map((b) => `• **${b.number} · ${b.name}** — ${b.subtitle}`).join('\n') +
        `\n\nAsk me about any specific division (Motors, Accessories, Wheel Alignment, or Nano Ceramic)!`,
      links: [
        { label: 'Accessories', to: '/accessories' },
        { label: 'Motors', to: '/motors' },
        { label: 'Wheel Alignment', to: '/alignment' },
        { label: 'Nano Ceramic', to: '/nano-ceramic' },
      ],
    }),
  },
  {
    id: 'car-brands',
    priority: 6,
    phrases: [
      'car brands',
      'car brand',
      'which cars',
      'what cars',
      'brands do you service',
      'multi brand',
      'supported brands',
      'vehicle brands',
      'mercedes benz',
    ],
    keywords: [
      'audi',
      'bmw',
      'benz',
      'mercedes',
      'maruti',
      'suzuki',
      'hyundai',
      'tata',
      'mahindra',
      'kia',
      'toyota',
      'honda',
      'mg',
      'renault',
      'skoda',
      'volkswagen',
      'nissan',
      'citroen',
      'jeep',
    ],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**GUJAPPA MOTORS** services **17+ featured automobile brands** plus other brand vehicles:\n\n` +
        `${featuredBrands}, and **Other Brand Vehicles** *(All Makes Welcome)*.`,
      links: [{ label: 'View Brands on Motors Page', to: '/motors' }],
    }),
  },
  {
    id: 'motors',
    priority: 5,
    phrases: [
      'gujappa motors',
      'car service',
      'paid service',
      'running repair',
      'running repairs',
      'accident repair',
      'accident repairs',
      'tin work',
      'paint booth',
      'ac repair',
      'engine repair',
    ],
    keywords: [
      'motors',
      'motor',
      'service',
      'servicing',
      'repair',
      'repairs',
      'accident',
      'tinkering',
      'tin',
      'painting',
      'paint',
      'denting',
      'brake',
      'brakes',
      'engine',
      'transmission',
      'suspension',
      'mechanical',
      'workshop',
      'mechanic',
    ],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**GUJAPPA MOTORS** *(10+ Years Experience)* — Complete multi-brand car care:\n` +
        MOTORS_CATEGORIES.map((c) => `• **${c.code}. ${c.title}:** ${c.items.slice(0, 3).join(', ')}...`).join('\n') +
        `\n• **D. Tin Work & Painting:** Enclosed paint booth, denting, bodywork & refinishing\n` +
        `• **Insurance Claim Assistance** & **Doorstep Pickup/Drop** *(subject to service area)*\n\n` +
        `Hours: Mon–Sat 9:00 AM – 7:00 PM · **Closed on Sunday**\nPhone: +91 76396 85777, +91 76395 89777`,
      links: [
        { label: 'GUJAPPA MOTORS Page', to: '/motors' },
        { label: '3D Motors Workshop', to: '/virtual-workshop?facility=motors' },
      ],
    }),
  },
  {
    id: 'accessories',
    priority: 5,
    phrases: ['gujappa accessories', 'seat cover', 'seat covers', 'leather seat', 'floor mat', '7d mat', 'dash cam', 'dash camera', 'accessory brands'],
    keywords: ['accessories', 'accessory', 'seat', 'seats', 'mat', 'mats', 'dashcam', 'perfume', 'armrest', 'sunshade', 'interior', 'exterior'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**GUJAPPA ACCESSORIES** *(20+ Years Experience)* — 8 upgrade categories:\n` +
        ACCESSORIES_CATEGORIES.map((c) => `• ${c.title}`).join('\n') +
        `\n\n**Featured Brands:**\n` +
        accessoryBrandsFlat.map((line) => `• ${line}`).join('\n') +
        `\n\nPhone: +91 94426 25058, +91 94877 85058 · Sun: 9:00 AM – 2:00 PM`,
      links: [
        { label: 'Accessories Page', to: '/accessories' },
        { label: '3D Studio Tour', to: '/virtual-workshop?facility=accessories-ceramic' },
      ],
    }),
  },
  {
    id: 'alignment',
    priority: 6,
    phrases: ['wheel alignment', 'wheel balancing', '3d alignment', 'tyre sales', 'tyre brand', 'tyre brands', 'tire brand', 'tire brands'],
    keywords: ['alignment', 'align', 'balancing', 'balance', 'wheel', 'wheels', 'tyre', 'tyres', 'tire', 'tires', 'bridgestone', 'goodyear', 'continental', 'camber', 'caster', 'toe', 'steering'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**GUJAPPA WHEEL ALIGNMENT** — Precision alignment & tyres:\n` +
        ALIGNMENT_SERVICES.map((s) => `• **${s.title}**`).join('\n') +
        `\n• **Wheel Balancing Area** (computerised dynamic balancing)\n` +
        `• **Tyre Brands:** ${tyreBrandNames} *(subject to availability)*\n\n` +
        `Phone: +91 80158 35058 · Mon–Sat: 9:00 AM – 7:00 PM · Sun: 9:00 AM – 2:00 PM`,
      links: [
        { label: 'Wheel Alignment Page', to: '/alignment' },
        { label: '3D Alignment Bay', to: '/virtual-workshop?facility=alignment' },
      ],
    }),
  },
  {
    id: 'nano-ceramic',
    priority: 6,
    phrases: ['nano ceramic', 'ceramic coating', 'ppf coating', 'paint protection film', 'graphene coating', 'paint correction'],
    keywords: ['ceramic', 'nano', 'ppf', 'graphene', 'coating', 'polish', 'polishing', 'detailing', 'protection', 'gloss'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**GUJAPPA NANO CERAMIC** *(7+ Years Experience)* — Advanced surface protection:\n` +
        NANO_CERAMIC_SOLUTIONS.map((s) => `• **${s.title}** — ${s.eyebrow || s.description.slice(0, 75)}`).join('\n') +
        `\n\nPhone: +91 94426 25058, +91 94877 85058 · Mon–Sat: 9:00 AM – 7:00 PM · Sun: 9:00 AM – 2:00 PM`,
      links: [
        { label: 'Nano Ceramic Page', to: '/nano-ceramic' },
        { label: '3D Ceramic Studio', to: '/virtual-workshop?facility=accessories-ceramic' },
      ],
    }),
  },
  {
    id: 'virtual-workshop',
    priority: 6,
    phrases: ['virtual workshop', 'virtual tour', '3d tour', '3d view', 'cinematic mode', 'master map', 'campus map'],
    keywords: ['virtual', '3d', 'cinematic', 'walkthrough', 'tour', 'blueprint'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `Our **3D Virtual Workshop** lets you explore the entire Pudukkottai – Madurai Road campus digitally:\n` +
        `• **Master Campus Map** (Malaiyeedu Roundabout → TVS Roundabout)\n` +
        `• **GUJAPPA MOTORS** (20 zones) · **Accessories & Nano Ceramic** (21 zones) · **Wheel Alignment** (8 zones)\n` +
        `• **Cinematic Mode** (automatic drone-style fly-through) & **First-Person Walkthrough**`,
      links: [
        { label: 'Open Virtual Workshop', to: '/virtual-workshop' },
        { label: 'Launch Cinematic Mode', to: '/virtual-workshop?facility=master&cinematic=1' },
      ],
    }),
  },
  {
    id: 'about-history',
    priority: 5,
    phrases: ['about gujappa', 'company history', 'when was gujappa started', 'how many employees', 'how many technicians', 'how many customers'],
    keywords: ['about', 'history', 'journey', 'founded', 'established', '2006', 'started', 'employees', 'technicians', 'customers', 'acre', 'award', 'awards', 'certificate', 'certification', 'aiawa', 'mobil', 'exxonmobil'],
    minScore: 2,
    respond: () => ({
      type: 'info',
      text:
        `**About GUJAPPA:**\n` +
        `Started in **2006** as a ~2,500 sq. ft. car wash with 5 employees, now grown into an approximate **1-acre automotive destination** in Pudukkottai.\n\n` +
        `• **120+** Employees & Technicians *(GUJAPPA-wide)*\n` +
        `• **100,000+** Customers Served *(GUJAPPA-wide)*\n` +
        `• **1,500+** Average Monthly Vehicles\n` +
        `• **Recognitions:** ${recognitionNames}\n\n` +
        `*(Figures and historical recognitions are subject to management confirmation prior to publication.)*`,
      links: [{ label: 'Read Our Story', to: '/about' }],
    }),
  },
  {
    id: 'greeting',
    priority: 1,
    phrases: ['good morning', 'good afternoon', 'good evening', 'who are you'],
    keywords: ['hi', 'hello', 'hey', 'lucy', 'vanakkam', 'namaste'],
    minScore: 2,
    exactShortGreeting: true,
    respond: () => ({
      type: 'info',
      text:
        `Hello! I’m **Lucy**, your assistant for **GUJAPPA** in Pudukkottai.\n\n` +
        `I can help with our **4 businesses**, **services & audio/accessory brands**, **17+ supported car brands**, **operating hours**, **location near Ram Theatre Bus Stop**, **phone numbers**, and our **3D Virtual Workshop**.`,
      links: [
        { label: 'Our Businesses', to: '/businesses' },
        { label: '3D Virtual Workshop', to: '/virtual-workshop' },
      ],
    }),
  },
];

/**
 * Matches a user message strictly against GUJAPPA's verified knowledge base
 * using whole-word matching. If out of scope or below confidence threshold,
 * forwards directly to WhatsApp +91 95970 30494.
 */
export function askLucy(rawInput = '') {
  const rawQuery = rawInput.trim();
  const q = rawQuery.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

  if (!q) {
    return buildFallbackResponse('');
  }

  // Always escalate explicit price, booking, availability, complaint or off-topic queries
  for (const trigger of ESCALATION_TRIGGERS) {
    if (hasWholeTerm(q, trigger)) {
      return buildFallbackResponse(rawQuery);
    }
  }

  // Handle compound Location + Phone question in one crisp answer
  const asksLocation =
    hasWholeTerm(q, 'where') ||
    hasWholeTerm(q, 'location') ||
    hasWholeTerm(q, 'located') ||
    hasWholeTerm(q, 'address') ||
    hasWholeTerm(q, 'directions');
  const asksPhone =
    hasWholeTerm(q, 'phone') ||
    hasWholeTerm(q, 'phones') ||
    hasWholeTerm(q, 'number') ||
    hasWholeTerm(q, 'numbers') ||
    hasWholeTerm(q, 'call') ||
    hasWholeTerm(q, 'contact');

  if (asksLocation && asksPhone) {
    return {
      type: 'info',
      text: `${LOCATION_BLOCK}\n\n${PHONE_BLOCK}`,
      links: [
        { label: 'Master 3D Campus Map', to: '/virtual-workshop?facility=master' },
        { label: 'Contact Page', to: '/contact' },
      ],
      externalLink: { label: 'Open in Google Maps', href: CONTACT_CONFIG.googleMapsUrl },
    };
  }

  const tokens = new Set(q.split(' '));
  let bestIntent = null;
  let bestScore = 0;
  let bestPriority = 0;

  for (const intent of INTENTS) {
    // Keep greeting strict so unrelated sentences starting with "hi" never hit greeting
    if (intent.exactShortGreeting && tokens.size > 4 && !tokens.has('lucy')) {
      continue;
    }

    let score = 0;
    for (const phrase of intent.phrases) {
      if (q === phrase) {
        score += 6;
      } else if (hasWholeTerm(q, phrase)) {
        score += 4;
      }
    }
    for (const kw of intent.keywords) {
      if (tokens.has(kw)) {
        score += 2;
      }
    }

    const prio = intent.priority || 1;
    if (
      score >= intent.minScore &&
      (score > bestScore || (score === bestScore && prio > bestPriority))
    ) {
      bestScore = score;
      bestPriority = prio;
      bestIntent = intent;
    }
  }

  if (!bestIntent) {
    return buildFallbackResponse(rawQuery);
  }

  return bestIntent.respond(rawQuery);
}
