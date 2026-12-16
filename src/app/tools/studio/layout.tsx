import type { Metadata } from 'next';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Before & After Project Photo Studio',
  description: 'Compare before-and-after trade work interactively and generate clean project showcase cards for your Blu Portfolio.',
  alternates: { canonical: '/tools/studio' },
  openGraph: {
    title: 'Before & After Project Photo Studio | Blu',
    description: 'Compare before-and-after trade work interactively and generate clean project showcase cards for your Blu Portfolio.',
    url: '/tools/studio',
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
        name="Before & After Project Photo Studio"
        description="Compare before-and-after trade work interactively and generate clean project showcase cards for your Blu Portfolio."
        path="/tools/studio"
      />
      {children}
    </>
  );
}
