import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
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

export default async function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tx = await getT();
  return (
    <>
      <ToolJsonLd
        name="Job-Site Photo Compressor & Resizer"
        description={tx('Compress and resize job-site project photos to crisp WebP or JPEG directly in your browser before uploading to your Blu Portfolio.')}
        path="/tools/image"
      />
      {children}
    </>
  );
}
