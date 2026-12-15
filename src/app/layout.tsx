import type { Metadata } from 'next';
import {
  Inter,
  JetBrains_Mono,
  Manrope,
  Noto_Sans_Sinhala,
  Noto_Sans_Tamil,
} from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { LocaleProvider } from '@/lib/i18n';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { JsonLd } from '@/components/seo/JsonLd';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala'],
  variable: '--font-sinhala',
  display: 'swap',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  variable: '--font-tamil',
  display: 'swap',
});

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
  authors: [{ name: 'Blu Innovations (Private) Limited', url: SITE_URL }],
  creator: 'Blu',
  publisher: 'Blu',
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: './' },
  openGraph: {
    type: 'website',
    locale: 'en_LK',
    url: SITE_URL,
    siteName: 'Blu',
    title: 'Blu | Professional Identity & Portfolios for Skilled Trades in Sri Lanka',
    description:
      'Build your verified professional profile, share proof-of-work portfolios and digital Blu Cards, and showcase NVQ credentials across Sri Lanka.',
    images: [
      {
        url: '/images/studio/trade-electrical.jpg',
        width: 1200,
        height: 630,
        alt: 'Blu Professional Network for Skilled Workers in Sri Lanka',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blu | Professional Network for Skilled Workers in Sri Lanka',
    description:
      'Verified professional profiles, proof-of-work portfolios, digital Blu Cards, and trade tools built for Sri Lanka skilled professionals.',
    images: ['/images/studio/trade-electrical.jpg'],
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
      legalName: 'Blu Innovations (Private) Limited',
      url: SITE_URL,
      logo: `${SITE_URL}/images/blu-logo.png`,
      email: 'support@blu.lk',
      telephone: '+94777934540',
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
  const fontVars = `${inter.variable} ${manrope.variable} ${jetbrainsMono.variable} ${notoSinhala.variable} ${notoTamil.variable}`;

  return (
    <html lang="en" className={fontVars}>
      <head>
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
