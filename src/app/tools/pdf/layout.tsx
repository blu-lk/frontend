import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Browser PDF Merge, Split, Rotate & Watermark',
  description: 'Merge, split, rotate, and watermark PDF quotations, BOQs, and certificates locally in your browser without uploading private files.',
  alternates: { canonical: '/tools/pdf' },
  openGraph: {
    title: 'Browser PDF Merge, Split, Rotate & Watermark | Blu',
    description: 'Merge, split, rotate, and watermark PDF quotations, BOQs, and certificates locally in your browser without uploading private files.',
    url: '/tools/pdf',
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
        name="Browser PDF Merge, Split, Rotate & Watermark"
        description={tx('Merge, split, rotate, and watermark PDF quotations, BOQs, and certificates locally in your browser without uploading private files.')}
        path="/tools/pdf"
      />
      {children}
    </>
  );
}
