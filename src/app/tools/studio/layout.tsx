import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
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

export default async function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tx = await getT();
  return (
    <>
      <ToolJsonLd
        name="Before & After Project Photo Studio"
        description={tx('Compare before-and-after trade work interactively and generate clean project showcase cards for your Blu Portfolio.')}
        path="/tools/studio"
      />
      {children}
    </>
  );
}
