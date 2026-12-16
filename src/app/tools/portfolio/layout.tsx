import type { Metadata } from 'next';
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

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolJsonLd
        name="Standalone Trade Portfolio PDF Builder"
        description="Assemble a photo-led PDF trade portfolio showcasing completed Sri Lankan electrical, HVAC, solar, plumbing, and civil projects."
        path="/tools/portfolio"
      />
      {children}
    </>
  );
}
