import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { LocaleProvider } from '@/lib/i18n';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { JsonLd } from '@/components/seo/JsonLd';

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: {
    default: 'Blu | Professional Network & Portfolios for Sri Lanka Skilled Trades',
    template: '%s | Blu',
  },
  description:
    'Build a verified professional identity, showcase completed work portfolios, share your digital Blu Card on WhatsApp, and connect with employers across Sri Lanka.',
  keywords: [
    'skilled professionals Sri Lanka',
    'blue collar professional network Sri Lanka',
    'electrician portfolio Sri Lanka',
    'HVAC technician Sri Lanka',
    'solar technician Sri Lanka',
    'NVQ qualified technicians',
    'Blu Card Sri Lanka',
    'Blu professional profile',
    'LKR invoice generator',
    'hardware stores near me Sri Lanka',
    'wire gauge MCB calculator Sri Lanka',
    'solar PV sizer Sri Lanka CEB',
    'skilled technician jobs Sri Lanka',
  ],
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
    siteName: 'Blu',
    title: 'Blu | Professional Identity & Portfolios for Skilled Trades in Sri Lanka',
    description:
      'Build your verified professional profile, share proof-of-work portfolios and digital Blu Cards, and showcase NVQ credentials across Sri Lanka.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blu | Professional Network for Skilled Workers in Sri Lanka',
    description:
      'Verified professional profiles, proof-of-work portfolios, digital Blu Cards, and trade tools built for Sri Lanka skilled professionals.',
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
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
        <LocaleProvider>
          <AuthProvider>
            <SiteChrome>{children}</SiteChrome>
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
