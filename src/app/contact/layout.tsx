import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Contact Blu Sri Lanka',
  description: 'Reach Blu support in Colombo for professional profiles, employer onboarding, hardware supplier listings, or verification inquiries.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Blu Sri Lanka | Blu',
    description: 'Reach Blu support in Colombo for professional profiles, employer onboarding, hardware supplier listings, or verification inquiries.',
    url: '/contact',
  },
};

const contactJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      name: 'Contact Blu Sri Lanka',
      url: `${SITE_URL}/contact`,
      description: 'Reach Blu support in Colombo for professional profiles, employer onboarding, hardware supplier listings, or verification inquiries.',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_URL}/contact` },
      ],
    },
  ],
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd data={contactJsonLd} />
      {children}
    </>
  );
}
