import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const PRIMARY_TOOL_LIST = [
  { name: 'Before & After Visual Studio', path: '/tools/studio' },
  { name: 'LKR Invoices & Quotations Builder', path: '/tools/business' },
  { name: 'Signed Job Completion & Warranty Certificate', path: '/tools/warranty' },
  { name: 'Crew Daily Wage, Advances & Job Profit Tracker', path: '/tools/crew' },
  { name: '16 Sri Lankan Trade & Material Estimators', path: '/tools/estimate' },
  { name: 'Sri Lanka AC BTU, Copper Pipe & Breaker Sizer', path: '/tools/hvac' },
  { name: 'Plumbing Pipe, Tank & Booster Pump Sizer', path: '/tools/plumbing' },
  { name: 'BS 7671 Wire Gauge, MCB & Voltage Drop Sizer', path: '/tools/wire-sizing' },
  { name: 'Solar PV & CEB Net-Metering Sizer', path: '/tools/solar' },
  { name: 'Sri Lanka CEB Electricity & AC Cost Calculator', path: '/tools/electricity' },
  { name: 'Site Inspection & Handover Checklist PDF', path: '/tools/handover' },
  { name: 'Visual PDF Signer & Stamping Studio', path: '/tools/sign' },
  { name: 'QR Code Studio (WhatsApp, vCard & BLU Profile)', path: '/tools/qr' },
  { name: 'PDF Merge, Split, Rotate & Watermark Studio', path: '/tools/pdf' },
  { name: 'Image Optimizer & WebP Converter', path: '/tools/image' },
  { name: 'Formula BOQ Spreadsheets', path: '/tools/sheets' },
  { name: 'Trade Docs & Site Notes', path: '/tools/docs' },
  { name: 'Quick Digital Business Card Builder', path: '/tools/card' },
  { name: 'Quick Trade Portfolio PDF Builder', path: '/tools/portfolio' },
];

export const metadata: Metadata = {
  title: {
    default: 'BLU Open Source & Trade Toolkit | 19 Free Sri Lankan Technician Calculators & Tool Requests',
    template: '%s | BLU Trade Toolkit',
  },
  description:
    '19 free, open-source browser-native utilities for Sri Lankan electricians, AC technicians, plumbers, masons, welders, and contractors plus community tool requests.',
  keywords: [
    'open source trade tools Sri Lanka',
    'BluWorker community tools',
    'trade calculators Sri Lanka',
    'wire gauge calculator Sri Lanka',
    'BS 7671 cable size MCB calculator',
    'AC BTU calculator Sri Lanka',
    'plumbing booster pump HP calculator Sri Lanka',
    'concrete sand cube cement bag calculator Sri Lanka',
    'solar PV system sizer Sri Lanka CEB',
    'CEB electricity bill calculator Sri Lanka',
    'LKR invoice quotation generator Sri Lanka',
    'job completion warranty certificate Sri Lanka',
    'before and after photo maker tradespeople',
    'BLU Trade Toolkit',
  ],
  alternates: { canonical: '/tools' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/tools`,
    title: 'BLU Trade Toolkit | 19 Free Field Calculators & PDF Tools',
    description:
      'Free browser-native field calculators and document builders for Sri Lankan skilled workers: Before & After studio, LKR quotes, crew pay, AC BTU, plumbing pump, concrete BOQ, wire sizing, and solar PV.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BLU Trade Toolkit | 19 Free Sri Lankan Trade Tools',
    description:
      'Before & After cards, LKR invoices, crew wage ledger, AC BTU, plumbing pump, concrete sand/metal cubes, BS 7671 wire gauge, and solar sizers.',
  },
};

const toolsJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'BLU Trade Toolkit (19 Free Sri Lankan Technician Utilities)',
      url: `${SITE_URL}/tools`,
      description:
        '19 browser-native field calculators and document builders for Sri Lankan electricians, AC technicians, plumbers, masons, welders, solar installers, and trade crews.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.blu-tools-faq'],
      },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: PRIMARY_TOOL_LIST.length,
        itemListElement: PRIMARY_TOOL_LIST.map((tool, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: tool.name,
          url: `${SITE_URL}${tool.path}`,
        })),
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'BLU Trade Toolkit', item: `${SITE_URL}/tools` },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Are all 19 BLU Trade Toolkit calculators free to use on mobile phones?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Every calculator, Before & After photo studio, LKR quotation generator, crew wage ledger, and PDF signer in the BLU Trade Toolkit runs free directly inside your phone or desktop browser with no mandatory paywall.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do the calculators support Sri Lankan units like LKR, 100 cu.ft cubes, and CEB tariffs?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. BLU calculators are calibrated specifically for Sri Lanka: LKR pricing, CEB domestic electricity slabs and net metering, 230V/400V BS 7671 cable tables, 100 cu.ft sand and metal cubes, 50kg cement bags, Sri Lankan perches, and tropical AC BTU cooling loads.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are my site photos, PDFs, and crew wage sheets kept private?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. All PDF signing, photo comparisons, image optimization, and wage calculations run locally inside your browser memory without uploading sensitive files unless you explicitly choose Cloud Save while signed in.',
          },
        },
        {
          '@type': 'Question',
          name: 'How can a tradesperson request a new open-source tool on BLU?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Use the Open Source Tool Request form above on blu.lk/tools to describe your trade, job-site problem, and preferred calculator or PDF/WhatsApp output. Every request goes straight to the BLU engineering review queue.',
          },
        },
      ],
    },
  ],
};

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={toolsJsonLd} />
      {children}
    </>
  );
}
