import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { LocaleProvider } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { JsonLd } from '@/components/seo/JsonLd';

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#19345F' },
    { media: '(prefers-color-scheme: dark)', color: '#19345F' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: 'Blu Sri Lanka | Find Skilled Workers, Technicians & Trade Jobs',
    template: '%s | Blu Sri Lanka',
  },
  description:
    'Sri Lanka\'s professional network for skilled workers and technicians. Find electricians, plumbers, AC & HVAC technicians, solar installers, mechanics, welders, and carpenters across all 25 districts, see their work, and check which details Blu has verified.',
  keywords: [
    'skilled workers Sri Lanka',
    'blue collar workers Sri Lanka',
    'blue collar jobs Sri Lanka',
    'find technicians Sri Lanka',
    'electricians Colombo',
    'plumbers in Sri Lanka',
    'AC technician near me Sri Lanka',
    'HVAC technician Sri Lanka',
    'solar technician Sri Lanka',
    'welders and carpenters Sri Lanka',
    'NVQ qualified technicians Sri Lanka',
    'Blu Card Sri Lanka',
    'Blu professional profile',
    'hardware stores near me Sri Lanka',
    'wire gauge MCB calculator Sri Lanka',
    'solar PV sizer Sri Lanka CEB',
    'skilled technician jobs Sri Lanka',
  ],
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  applicationName: 'Blu',
  category: 'Professional Network',
  authors: [{ name: 'Blu Innovations (Private) Limited', url: SITE_URL }],
  creator: 'Blu',
  publisher: 'Blu',
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: './' },
  openGraph: {
    type: 'website',
    locale: 'en_LK',
    alternateLocale: ['si_LK', 'ta_LK'],
    url: SITE_URL,
    siteName: 'Blu Sri Lanka',
    title: 'Blu Sri Lanka | Find Skilled Workers, Technicians & Trade Jobs',
    description:
      'Discover electricians, plumbers, AC technicians, solar installers, mechanics, welders, carpenters, and NVQ graduates across Sri Lanka, with clear badges for verified details.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blu Sri Lanka | Skilled Workers & Trade Jobs',
    description:
      'Skilled worker profiles, work portfolios, digital Blu Cards, domestic skilled jobs, and free trade tools across all 25 districts of Sri Lanka.',
  },
  other: {
    'geo.region': 'LK',
    'geo.placename': 'Colombo',
    'geo.position': '6.9271;79.8612',
    ICBM: '6.9271, 79.8612',
  },
  icons: {
    icon: [
      { url: '/images/blu-mark.svg', type: 'image/svg+xml' },
      { url: '/images/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/images/favicon.png', sizes: '64x64', type: 'image/png' },
    ],
    apple: [{ url: '/images/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/images/favicon.png',
  },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'BLU',
      alternateName: ['Blu', 'Blu Sri Lanka', 'BLU Sri Lanka'],
      legalName: 'Blu Innovations (Private) Limited',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        '@id': `${SITE_URL}/#logo`,
        url: `${SITE_URL}/images/icon-512.png`,
        contentUrl: `${SITE_URL}/images/icon-512.png`,
        width: 512,
        height: 512,
        caption: 'BLU Sri Lanka official monogram',
      },
      image: `${SITE_URL}/images/icon-512.png`,
      description:
        'Sri Lanka professional network, proof-of-work portfolio platform, employer discovery, domestic careers, 25-district approved hardware supplier directory, and free browser-native trade calculators for skilled tradespeople and NVQ graduates.',
      email: 'support@blu.lk',
      telephone: '+94777934540',
      knowsAbout: [
        'Sri Lanka skilled trades',
        'NVQ Levels 1-7 qualifications',
        'BS 7671 electrical wiring and switchgear',
        'Sri Lanka CEB rooftop solar PV net metering',
        'Commercial HVAC, AC BTU sizing and VRF refrigeration',
        'Plumbing, booster pumps and MEP engineering',
        'Concrete BOQ, masonry and construction estimating',
        'Commission-free skilled trade job matching (BLU Match)',
        'Sri Lanka hardware stores and trade suppliers',
      ],
      foundingLocation: {
        '@type': 'Place',
        name: 'Colombo, Sri Lanka',
      },
      knowsLanguage: ['English', 'Sinhala', 'Tamil'],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+94-777-934-540',
        email: 'support@blu.lk',
        contactType: 'customer support',
        areaServed: 'LK',
        availableLanguage: ['English', 'Sinhala', 'Tamil'],
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Colombo',
        addressCountry: 'LK',
      },
      areaServed: { '@type': 'Country', name: 'Sri Lanka' },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Blu',
      inLanguage: ['en-LK', 'si-LK', 'ta-LK'],
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/professionals?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt" />
        <link rel="alternate" type="text/plain" title="LLMs Full Reference" href="/llms-full.txt" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
        <JsonLd data={orgJsonLd} />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-blu-surface text-blu-ink antialiased">
        <LocaleProvider initialLocale={locale}>
          <AuthProvider>
            <SiteChrome>{children}</SiteChrome>
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
