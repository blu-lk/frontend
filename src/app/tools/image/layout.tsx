import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Job-Site Photo Compressor & Resizer',
  description: 'Compress and resize job-site project photos to crisp WebP or JPEG directly in your browser before uploading to your Blu Portfolio.',
  alternates: { canonical: '/tools/image' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
