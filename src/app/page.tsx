import type { Metadata } from 'next';
import { apiFetch } from '@/lib/api';
import { HomeClientView } from '@/components/home/HomeClientView';
import { JsonLd } from '@/components/seo/JsonLd';
import type { PublicHomeV1Payload } from '@/types/pro';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: {
    absolute: 'BLU Sri Lanka | Find Verified Skilled Workers, Technicians & Blue-Collar Pros',
  },
  description:
    'Sri Lanka\'s professional network for verified blue-collar workers and skilled technicians. Discover NVQ-qualified electricians, plumbers, HVAC & solar installers, mechanics, and carpenters across all 25 districts, post jobs via BLU Match, or use 19 free trade tools.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    title: 'BLU Sri Lanka | Find Verified Skilled Workers, Technicians & Blue-Collar Pros',
    description:
      'Discover electricians, plumbers, AC & HVAC technicians, solar installers, mechanics, and NVQ graduates across all 25 districts of Sri Lanka, match on BLU Match, or use 19 free trade tools.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BLU Sri Lanka | Skilled Workers, BLU Match & Free Trade Tools',
    description:
      'Verified worker profiles, work portfolios, digital BLU Cards, commission-free BLU Match, domestic careers, and 19 free trade tools across Sri Lanka.',
  },
};

const homeAeoJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: 'BLU Sri Lanka | Professional Network & Portfolios for Skilled Trades',
      description:
        'Sri Lanka professional network for skilled tradespeople, NVQ technicians, contractors, and employers. Build verified BLU Profiles, showcase work portfolios, share BLU Cards, discover domestic trade careers, and find approved hardware stores.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.blu-home-faq'],
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is BLU Sri Lanka?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'BLU (blu.lk), operated by Blu Innovations (Private) Limited in Colombo, is Sri Lanka\'s professional network, visual portfolio platform, commission-free job matcher (BLU Match), domestic career hub, approved hardware supplier directory, and free 19-tool trade suite built for electricians, HVAC technicians, solar installers, plumbers, mechanics, contractors, and NVQ graduates.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does BLU Match connect homeowners and businesses with tradespeople?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'On BLU Match (blu.lk/match), homeowners and businesses post a repair or installation job in 30 seconds with a photo, district, and budget. Up to 5 skilled professionals match and quote directly on WhatsApp with zero commission and optional signed warranty PDFs.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does BLU verify technician identity and NVQ qualifications?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'BLU clearly separates verified credentials from self-declared profile details. Identity Verified confirms private review of a government NIC and live selfie, while Qualification Verified confirms administrative review of NVQ (Levels 1-7), TVEC, NAITA, VTA, CGTTI, or trade certificates.',
          },
        },
        {
          '@type': 'Question',
          name: 'What is a digital BLU Card and how do tradespeople share it?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Every published BLU Profile includes a free digital BLU Card at blu.lk/in/username/card featuring your portrait, verified status, scannable QR code, WhatsApp share link, one-tap .vcf contact download, high-resolution PNG card export, and a 300-DPI printable PDF business card.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are BLU\'s trade calculators and hardware directory free to use?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. All 19 browser-native utilities in the BLU Trade Toolkit (including the Before & After Studio, BS 7671 Wire Gauge & MCB Sizer, AC BTU & Pipe Sizer, Plumbing Pump Sizer, Crew Wage Tracker, Solar PV Sizer, LKR Invoice Builder, and Signed Warranty Certificate) plus the 25-district Hardware Directory are free with no worker fees.',
          },
        },
        {
          '@type': 'Question',
          name: 'How can Sri Lankan employers hire across all 25 districts on BLU?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Engineering companies, solar EPCs, workshops, and contractors register a Company Page on BLU, complete business registration verification, publish domestic full-time, contract, or apprenticeship roles, verify employee affiliations, and filter NVQ-qualified technicians across all 25 districts from Colombo and Kandy to Galle, Jaffna, and Batticaloa.',
          },
        },
      ],
    },
  ],
};

async function loadPublicHome(): Promise<PublicHomeV1Payload | null> {
  try {
    return await apiFetch<PublicHomeV1Payload>('/api/v1/public/home', {
      token: null,
      cache: 'no-store',
    });
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const data = await loadPublicHome();
  return (
    <>
      <JsonLd data={homeAeoJsonLd} />
      <HomeClientView data={data} />
    </>
  );
}
