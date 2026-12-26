import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Standalone Trade Portfolio PDF Builder',
  description: 'Assemble a photo-led PDF trade portfolio showcasing completed Sri Lankan electrical, HVAC, solar, plumbing, and civil projects.',
  alternates: { canonical: '/tools/portfolio' },
  openGraph: {
    title: 'Standalone Trade Portfolio PDF Builder | Blu',
    description: 'Assemble a photo-led PDF trade portfolio showcasing completed Sri Lankan electrical, HVAC, solar, plumbing, and civil projects.',
    url: '/tools/portfolio',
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
        name="Standalone Trade Portfolio PDF Builder"
        description={tx('Assemble a photo-led PDF trade portfolio showcasing completed Sri Lankan electrical, HVAC, solar, plumbing, and civil projects.')}
        path="/tools/portfolio"
      />
      {children}
    </>
  );
}
