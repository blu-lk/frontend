import type { Metadata } from 'next';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Job-Site Photo Compressor & Resizer',
  description: 'Compress and resize job-site project photos to crisp WebP or JPEG directly in your browser before uploading to your Blu Portfolio.',
  alternates: { canonical: '/tools/image' },
  openGraph: {
    title: 'Job-Site Photo Compressor & Resizer | Blu',
    description: 'Compress and resize job-site project photos to crisp WebP or JPEG directly in your browser before uploading to your Blu Portfolio.',
    url: '/tools/image',
  },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolJsonLd
        name="Job-Site Photo Compressor & Resizer"
        description="Compress and resize job-site project photos to crisp WebP or JPEG directly in your browser before uploading to your Blu Portfolio."
        path="/tools/image"
      />
      {children}
    </>
  );
}
