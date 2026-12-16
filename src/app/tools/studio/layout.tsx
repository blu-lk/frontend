import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Before & After Project Photo Studio',
  description: 'Compare before-and-after trade work interactively and generate clean project showcase cards for your Blu Portfolio.',
  alternates: { canonical: '/tools/studio' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
