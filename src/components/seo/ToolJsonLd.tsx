import { JsonLd } from '@/components/seo/JsonLd';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export function ToolJsonLd({
  name,
  description,
  path,
  category = 'UtilitiesApplication',
}: {
  name: string;
  description: string;
  path: string;
  category?: string;
}) {
  const url = `${SITE_URL}${path}`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name,
        description,
        url,
        applicationCategory: category,
        operatingSystem: 'Web Browser',
        isAccessibleForFree: true,
        inLanguage: ['en-LK', 'si-LK', 'ta-LK'],
        areaServed: { '@type': 'Country', name: 'Sri Lanka' },
        isPartOf: { '@id': `${SITE_URL}/#website` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'LKR',
        },
        publisher: {
          '@id': `${SITE_URL}/#organization`,
          '@type': 'Organization',
          name: 'BLU',
          url: SITE_URL,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Trade Toolkit', item: `${SITE_URL}/tools` },
          { '@type': 'ListItem', position: 3, name, item: url },
        ],
      },
    ],
  };

  return <JsonLd data={data} />;
}
