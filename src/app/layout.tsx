import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { LocaleProvider } from '@/lib/i18n';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: {
    default: 'Blu | Professional Home Services & Digital Tools in Sri Lanka',
    template: '%s | Blu',
  },
  description:
    'Your home, in good hands. Book verified technicians, electricians, plumbers, cleaners, and air conditioning specialists across Colombo, Gampaha, Kandy, and Galle with upfront LKR pricing.',
  keywords: [
    'home services Sri Lanka',
    'Colombo home maintenance',
    'AC servicing Colombo',
    'deep cleaning Colombo',
    'electrician Colombo',
    'plumber Sri Lanka',
    'Blu Sri Lanka',
    'Blu Customer App',
    'Blu Worker App',
    'LKR invoice generator',
  ],
  authors: [{ name: 'Blu Innovations (Private) Limited', url: SITE_URL }],
  creator: 'Blu',
  publisher: 'Blu',
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_LK',
    url: SITE_URL,
    siteName: 'Blu',
    title: 'Blu | Professional Home Services in Sri Lanka',
    description:
      'Your home, in good hands. Book ID-verified professionals across Colombo, Kandy, and Galle with transparent LKR rates.',
    images: [
      {
        url: '/images/blu-home-services-hero-v2.webp',
        width: 1200,
        height: 630,
        alt: 'Blu Professional Home Services in Sri Lanka',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blu | Professional Home Services in Sri Lanka',
    description:
      'Book verified home care and repair professionals across Colombo, Kandy, and Galle with transparent LKR pricing.',
    images: ['/images/blu-home-services-hero-v2.webp'],
  },
  other: {
    'geo.region': 'LK',
    'geo.placename': 'Colombo',
  },
  icons: {
    icon: '/images/blu-logo.png',
    apple: '/images/blu-customer-app.png',
  },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Blu',
      legalName: 'Blu Innovations (Private) Limited',
      url: SITE_URL,
      logo: `${SITE_URL}/images/blu-logo.png`,
      email: 'support@blu.lk',
      telephone: '+94777934540',
      areaServed: [
        { '@type': 'City', name: 'Colombo' },
        { '@type': 'City', name: 'Dehiwala-Mount Lavinia' },
        { '@type': 'City', name: 'Gampaha' },
        { '@type': 'City', name: 'Kandy' },
        { '@type': 'City', name: 'Galle' },
        { '@type': 'Country', name: 'Sri Lanka' },
      ],
    },
    {
      '@type': 'HomeAndConstructionBusiness',
      '@id': `${SITE_URL}/#localbusiness`,
      name: 'Blu Home Services Sri Lanka',
      url: SITE_URL,
      image: `${SITE_URL}/images/blu-home-services-hero-v2.webp`,
      telephone: '+94777934540',
      priceRange: 'LKR 2,500 - LKR 25,000',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Colombo',
        addressCountry: 'LK',
      },
      parentOrganization: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Blu',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/services?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <JsonLd data={orgJsonLd} />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-white text-[#111318] antialiased">
        <LocaleProvider>
          <AuthProvider>
            <SiteChrome>{children}</SiteChrome>
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
