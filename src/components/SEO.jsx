import React from 'react';
import { Helmet } from 'react-helmet-async';
import { CONTACT_CONFIG } from '../data/contact';

export function SEO({
  title,
  description,
  path = '/',
  image = '/images/hero-automotive.jpg',
  schemaType = 'AutoRepair',
}) {
  const fullTitle = title
    ? `${title} | GUJAPPA`
    : 'GUJAPPA | Complete Automotive Solutions — Pudukkottai, Tamil Nadu';
  const canonicalUrl = `${CONTACT_CONFIG.siteUrl}${path}`;
  const ogImageUrl = image.startsWith('http') ? image : `${CONTACT_CONFIG.siteUrl}${image}`;

  // Verified business details only — no fabricated ratings, prices, or founding dates
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: 'GUJAPPA',
    description:
      description ||
      'GUJAPPA offers complete automotive solutions in Pudukkottai, Tamil Nadu across Motors, Accessories, Wheel Alignment, and Nano Ceramic Coating.',
    url: canonicalUrl,
    image: ogImageUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Pudukkottai',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    areaServed: {
      '@type': 'City',
      name: 'Pudukkottai',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'GUJAPPA Automotive Verticals',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'GUJAPPA MOTORS' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'GUJAPPA ACCESSORIES' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'GUJAPPA ALIGNMENT' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'GUJAPPA NANO CERAMIC' } },
      ],
    },
  };

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="GUJAPPA" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImageUrl} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImageUrl} />

      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  );
}
