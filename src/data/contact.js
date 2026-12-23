/**
 * Central Contact & WhatsApp Configuration for GUJAPPA
 * Official branch contact numbers and operating hours configured below.
 */

export const BRANCH_CONTACTS = [
  {
    id: 'accessories-ceramic',
    label: 'Accessories & Nano Ceramic',
    phones: [
      { display: '+91 94426 25058', raw: '919442625058' },
      { display: '+91 94877 85058', raw: '919487785058' },
    ],
    whatsappNumber: '919442625058',
    hoursMonSat: '9:00 AM – 7:00 PM',
    hoursSunday: '9:00 AM – 2:00 PM',
  },
  {
    id: 'motors',
    label: 'GUJAPPA MOTORS',
    phones: [
      { display: '+91 76396 85777', raw: '917639685777' },
      { display: '+91 76395 89777', raw: '917639589777' },
    ],
    whatsappNumber: '917639685777',
    hoursMonSat: '9:00 AM – 7:00 PM',
    hoursSunday: 'Closed',
  },
  {
    id: 'alignment',
    label: 'GUJAPPA Wheel Alignment',
    phones: [{ display: '+91 80158 35058', raw: '918015835058' }],
    whatsappNumber: '918015835058',
    hoursMonSat: '9:00 AM – 7:00 PM',
    hoursSunday: '9:00 AM – 2:00 PM',
  },
];

export function getBranchContact(branch = '') {
  const key = branch.toLowerCase();
  if (key.includes('motor')) {
    return BRANCH_CONTACTS.find((b) => b.id === 'motors');
  }
  if (key.includes('align') || key.includes('tyre')) {
    return BRANCH_CONTACTS.find((b) => b.id === 'alignment');
  }
  if (key.includes('accessor') || key.includes('ceramic') || key.includes('nano')) {
    return BRANCH_CONTACTS.find((b) => b.id === 'accessories-ceramic');
  }
  return BRANCH_CONTACTS[0];
}

export const CONTACT_CONFIG = {
  brandName: 'GUJAPPA',
  tagline: 'Complete Automotive Solutions',
  locationShort: 'Near Ram Theatre, Pudukkottai',
  locationFull: 'Near Ram Theatre Bus Stop, Pudukkottai – Madurai Road, Tamil Nadu',

  // Official GUJAPPA parent emblem (used site-wide across navbar, footer, favicon, loader)
  gMarkPath: '/logos/gujappa-g-mark.png',

  // Official GUJAPPA MOTORS logo (used EXCLUSIVELY for the GUJAPPA MOTORS division)
  motorsLogoPath: '/logos/gujappa-motors-logo.png',
  logoPath: '/logos/gujappa-g-mark.png',

  // Primary WhatsApp enquiry number (international digits-only format, no + or spaces)
  whatsappNumberPlaceholder: '919442625058',
  isWhatsAppConfigured: true,

  // Dedicated WhatsApp escalation number used by Lucy AI assistant
  lucyWhatsAppNumber: '919597030494',
  lucyWhatsAppDisplay: '+91 95970 30494',

  // Structured division contact details
  branchContacts: BRANCH_CONTACTS,

  // Public display contact details
  phoneDisplay: 'Accessories & Ceramic: +91 94426 25058 · Motors: +91 76396 85777 · Alignment: +91 80158 35058',
  emailDisplay: 'info@gujappa.com',
  addressLine1: 'Near Ram Theatre Bus Stop, Pudukkottai – Madurai Road',
  addressLine2: 'Pudukkottai, Tamil Nadu',
  hoursMonSat: 'Monday – Saturday: 9:00 AM – 7:00 PM (All Businesses)',
  hoursSunday: 'Sunday: 9:00 AM – 2:00 PM',
  hoursMotorsSunday: 'GUJAPPA MOTORS: Closed on Sunday',
  businessHours: 'Mon – Sat: 9:00 AM – 7:00 PM (All Businesses) · Sun: 9:00 AM – 2:00 PM (Motors Closed on Sunday)',
  googleMapsUrl: 'https://maps.google.com/?q=Ram+Theatre+Pudukkottai+Tamil+Nadu',

  // Canonical website domain used for SEO metadata & Open Graph tags
  siteUrl: 'https://gujappa.com',

  socialLinks: [
    { id: 'instagram', label: 'Instagram', handle: '@gujappa', href: '#' },
    { id: 'facebook', label: 'Facebook', handle: 'GUJAPPA', href: '#' },
    { id: 'youtube', label: 'YouTube', handle: 'GUJAPPA Automotive', href: '#' },
  ],
};

/**
 * Generates a branch-aware WhatsApp click-to-chat URL with pre-filled context message.
 */
export function buildWhatsAppUrl({
  branch = '',
  service = '',
  customMessage = '',
} = {}) {
  const contact = getBranchContact(branch);
  const number = contact?.whatsappNumber || CONTACT_CONFIG.whatsappNumberPlaceholder;
  let message = 'Hello Gujappa,';

  if (customMessage) {
    message = customMessage;
  } else if (branch && service) {
    message = `Hello Gujappa, I would like to enquire about "${service}" at ${branch} in Pudukkottai.`;
  } else if (branch) {
    message = `Hello Gujappa, I would like to enquire about services at ${branch} in Pudukkottai.`;
  } else {
    message = 'Hello Gujappa, I would like to enquire about your automotive services in Pudukkottai.';
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Generates a direct WhatsApp escalation link to +91 95970 30494 for Lucy
 * when a customer's question is outside Lucy's trained knowledge base.
 */
export function buildLucyWhatsAppUrl(question = '') {
  const number = CONTACT_CONFIG.lucyWhatsAppNumber;
  const trimmed = question.trim();
  const message = trimmed
    ? `Hello Gujappa, I asked Lucy on the website: "${trimmed}". Could you please help me with this?`
    : 'Hello Gujappa, I was chatting with Lucy on the website and would like to speak with your team.';
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
