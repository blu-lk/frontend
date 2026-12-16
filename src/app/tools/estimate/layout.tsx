import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '16 Sri Lankan Trade & Material Estimators',
  description: 'Estimate paint, tiles, concrete, masonry blocks, AC BTU, plumbing pipe sizing, roofing, and labour materials for Sri Lankan job sites.',
  alternates: { canonical: '/tools/estimate' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
