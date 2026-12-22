/**
 * Central Contact & WhatsApp Configuration for GUJAPPA
 * Replace placeholder values below with verified business details before production launch.
 */

export const CONTACT_CONFIG = {
  brandName: 'GUJAPPA',
  tagline: 'Complete Automotive Solutions',
  locationShort: 'Pudukkottai, Tamil Nadu',
  locationFull: 'Pudukkottai, Tamil Nadu, India',

  // Official GUJAPPA parent emblem (used site-wide across navbar, footer, favicon, loader)
  gMarkPath: '/logos/gujappa-g-mark.png',

  // Official GUJAPPA MOTORS logo (used EXCLUSIVELY for the GUJAPPA MOTORS division)
  motorsLogoPath: '/logos/gujappa-motors-logo.png',
  logoPath: '/logos/gujappa-g-mark.png',

  // WhatsApp enquiry number in international digits-only format (no + or spaces)
  // Example: '919876543210'
  whatsappNumberPlaceholder: '91XXXXXXXXXX',
  isWhatsAppConfigured: false,

  // Public display contact placeholders (update once verified details are provided)
  phoneDisplay: '+91 XXXXX XXXXX (Placeholder)',
  emailDisplay: 'info@gujappa.com (Placeholder)',
  addressLine1: '[Street Address / Landmark — To Be Updated]',
  addressLine2: 'Pudukkottai, Tamil Nadu – [PIN Code]',
  businessHours: '[Opening Hours — To Be Confirmed by Management]',
  googleMapsUrl: 'https://maps.google.com/?q=Pudukkottai,Tamil+Nadu,India',

  // Canonical website domain used for SEO metadata & Open Graph tags
  siteUrl: 'https://gujappa.com',

  socialLinks: [
    { id: 'instagram', label: 'Instagram', handle: '@gujappa (Placeholder)', href: '#' },
    { id: 'facebook', label: 'Facebook', handle: 'GUJAPPA (Placeholder)', href: '#' },
    { id: 'youtube', label: 'YouTube', handle: 'GUJAPPA Automotive (Placeholder)', href: '#' },
  ],
};

/**
 * Generates a central WhatsApp click-to-chat URL with pre-filled context message.
 */
export function buildWhatsAppUrl({
  branch = '',
  service = '',
  customMessage = '',
} = {}) {
  const number = CONTACT_CONFIG.whatsappNumberPlaceholder;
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
