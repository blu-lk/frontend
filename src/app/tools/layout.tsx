import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: {
    default: 'Blu Trade Toolkit · Free Sri Lankan Technician Utilities',
    template: '%s · Blu Trade Toolkit',
  },
  description:
    'Free browser-native tools for Sri Lankan electricians, HVAC, solar, and plumbing professionals: wire sizer, solar sizer, handover sheets, warranties, and LKR invoices.',
  keywords: [
    'wire gauge calculator Sri Lanka',
    'BS 7671 cable size MCB calculator',
    'solar PV system sizer Sri Lanka CEB',
    'CEB electricity bill calculator Sri Lanka',
    'LKR invoice generator Sri Lanka',
    'job completion warranty certificate Sri Lanka',
    'Blu Trade Toolkit',
  ],
  alternates: { canonical: '/tools' },
};

const toolsJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: 'Blu Trade Toolkit',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web Browser',
      url: `${SITE_URL}/tools`,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'LKR' },
      description:
        'Browser-native technical utilities for Sri Lankan skilled professionals including BS 7671 wire sizing, Solar PV sizing, site handover checklists, signed warranty certificates, LKR invoices, and CEB electricity estimators.',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Blu Trade Toolkit', item: `${SITE_URL}/tools` },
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
