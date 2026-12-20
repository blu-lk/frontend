import { apiFetch } from '@/lib/api';
import { HomeClientView } from '@/components/home/HomeClientView';
import { JsonLd } from '@/components/seo/JsonLd';
import type { PublicHomeV1Payload } from '@/types/pro';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const homeAeoJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: 'Blu | Professional Network & Portfolios for Sri Lanka Skilled Trades',
      description:
        'Sri Lanka professional network for skilled tradespeople, NVQ technicians, contractors, and employers. Build verified Blu Profiles, showcase work portfolios, share Blu Cards, discover domestic trade careers, and find hardware stores near you.',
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
          name: 'What is Blu Sri Lanka?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Blu (blu.lk) is Sri Lanka\'s professional network, proof-of-work portfolio platform, domestic career hub, and free trade toolkit built specifically for skilled technicians, electricians, HVAC engineers, solar PV installers, plumbers, mechanics, contractors, and NVQ graduates.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does Blu verify technician identity and NVQ qualifications?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Blu clearly separates verified credentials from self-declared details. Identity Verified confirms private review of a government NIC and live selfie, while Qualification Verified confirms review of NVQ (Levels 1-7), TVEC, NAITA, VTA, CGTTI, or trade certificates.',
          },
        },
        {
          '@type': 'Question',
          name: 'What is a digital Blu Card and how do tradespeople share it?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Every published Blu Profile includes a free digital Blu Card at blu.lk/in/username/card featuring the technician\'s portrait, verified status, scannable QR code, WhatsApp share link, one-tap vCard (.vcf) contact download, downloadable PNG card, and 300-DPI printable PDF business card.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are Blu\'s wire sizing, solar PV, LKR invoice, and hardware finder tools free?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. All 16 browser-native tools in the Blu Trade Toolkit, including the BS 7671 Wire Gauge & MCB Sizer, Sri Lanka Solar PV & CEB Net-Metering Sizer, LKR Invoice Builder, Signed Warranty Certificate, and live 25-district Hardware Near Me finder, are free to use.',
          },
        },
        {
          '@type': 'Question',
          name: 'How can Sri Lankan employers and MEP contractors hire on Blu?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Engineering companies, solar EPCs, workshops, and contractors can register a free Company Page on Blu, publish domestic full-time, contract, or apprenticeship vacancies, verify employee affiliations, and filter consenting NVQ-qualified technicians across all 25 districts.',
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
