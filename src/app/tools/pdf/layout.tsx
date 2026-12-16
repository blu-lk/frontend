import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Browser PDF Merge, Split, Rotate & Watermark',
  description: 'Merge, split, rotate, and watermark PDF quotations, BOQs, and certificates locally in your browser without uploading private files.',
  alternates: { canonical: '/tools/pdf' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
