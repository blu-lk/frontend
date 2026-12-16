import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'For Employers & Vocational Institutes',
  description: 'Register your Sri Lankan company on Blu, post domestic skilled trade roles, verify employee affiliations, and discover NVQ-qualified professionals.',
  alternates: { canonical: '/employers' },
  openGraph: {
    title: 'For Employers & Vocational Institutes | Blu',
    description: 'Register your Sri Lankan company on Blu, post domestic skilled trade roles, verify employee affiliations, and discover NVQ-qualified professionals.',
    url: '/employers',
  },
};

const employersJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: 'For Employers & Vocational Institutes',
      url: `${SITE_URL}/employers`,
      description: 'Register your Sri Lankan company on Blu, post domestic skilled trade roles, verify employee affiliations, and discover NVQ-qualified professionals.',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'For Employers', item: `${SITE_URL}/employers` },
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
      <JsonLd data={employersJsonLd} />
      {children}
    </>
  );
}
