import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Visual PDF Signer & Stamp Tool',
  description: 'Draw or type signatures and stamp PDF contracts, BOQs, and job completion certificates privately inside your browser.',
  alternates: { canonical: '/tools/sign' },
  openGraph: {
    title: 'Visual PDF Signer & Stamp Tool | Blu',
    description: 'Draw or type signatures and stamp PDF contracts, BOQs, and job completion certificates privately inside your browser.',
    url: '/tools/sign',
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
        name="Visual PDF Signer & Stamp Tool"
        description={tx('Draw or type signatures and stamp PDF contracts, BOQs, and job completion certificates privately inside your browser.')}
        path="/tools/sign"
      />
      {children}
    </>
  );
}
