import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: '16 Sri Lankan Trade & Material Estimators',
  description: 'Estimate paint, tiles, concrete, masonry blocks, AC BTU, plumbing pipe sizing, roofing, and labour materials for Sri Lankan job sites.',
  alternates: { canonical: '/tools/estimate' },
  openGraph: {
    title: '16 Sri Lankan Trade & Material Estimators | Blu',
    description: 'Estimate paint, tiles, concrete, masonry blocks, AC BTU, plumbing pipe sizing, roofing, and labour materials for Sri Lankan job sites.',
    url: '/tools/estimate',
  },
};

export default async function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tx = await getT();
  return (
    <>
      <ToolJsonLd
        name="16 Sri Lankan Trade & Material Estimators"
        description={tx('Estimate paint, tiles, concrete, masonry blocks, AC BTU, plumbing pipe sizing, roofing, and labour materials for Sri Lankan job sites.')}
        path="/tools/estimate"
      />
      {children}
    </>
  );
}
