import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { LocaleProvider } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { JsonLd } from '@/components/seo/JsonLd';

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: {
    default: 'Blu Sri Lanka | Find Verified Skilled Workers, Technicians & Blue-Collar Pros',
    template: '%s | Blu Sri Lanka',
  },
  description:
    'Sri Lanka\'s professional network for verified blue-collar workers and skilled technicians. Find NVQ-qualified electricians, plumbers, AC & HVAC technicians, solar installers, mechanics, welders, and carpenters across all 25 districts, inspect work portfolios, or hire on Blu Careers.',
  keywords: [
    'skilled workers Sri Lanka',
    'blue collar workers Sri Lanka',
    'blue collar jobs Sri Lanka',
    'find technicians Sri Lanka',
    'verified electricians Colombo',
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
    url: SITE_URL,
    siteName: 'Blu Sri Lanka',
    title: 'Blu Sri Lanka | Find Verified Skilled Workers, Technicians & Blue-Collar Pros',
    description:
      'Discover verified electricians, plumbers, AC technicians, solar installers, mechanics, welders, carpenters, and NVQ graduates across all 25 districts of Sri Lanka.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blu Sri Lanka | Verified Skilled Workers & Blue-Collar Network',
    description:
      'Verified blue-collar profiles, work portfolios, digital Blu Cards, domestic skilled jobs, and free trade tools across all 25 districts of Sri Lanka.',
  },
  other: {
    'geo.region': 'LK',
    'geo.placename': 'Colombo',
  },
  icons: {
    icon: '/images/blu-logo.png',
    apple: '/images/blu-logo.png',
  },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Blu',
      alternateName: 'Blu Sri Lanka',
      legalName: 'Blu Innovations (Private) Limited',
      url: SITE_URL,
      logo: `${SITE_URL}/images/blu-logo.png`,
      description:
        'Sri Lanka professional network, proof-of-work portfolio platform, employer discovery, domestic careers, live 25-district hardware finder, and browser-native trade calculators for skilled tradespeople and NVQ graduates.',
      email: 'support@blu.lk',
      telephone: '+94777934540',
      knowsAbout: [
        'Sri Lanka skilled trades',
        'NVQ Levels 1-7 qualifications',
        'BS 7671 electrical wiring and switchgear',
        'Sri Lanka CEB rooftop solar PV net metering',
        'Commercial HVAC and VRF refrigeration',
        'Plumbing and MEP engineering',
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
