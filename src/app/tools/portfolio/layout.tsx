import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Standalone Trade Portfolio PDF Builder',
  description: 'Assemble a photo-led PDF trade portfolio showcasing completed Sri Lankan electrical, HVAC, solar, plumbing, and civil projects.',
  alternates: { canonical: '/tools/portfolio' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
