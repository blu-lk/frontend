import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Visual PDF Signer & Stamp Tool',
  description: 'Draw or type signatures and stamp PDF contracts, BOQs, and job completion certificates privately inside your browser.',
  alternates: { canonical: '/tools/sign' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
