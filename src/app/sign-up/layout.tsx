import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Your Blu Account',
  description: 'Join Blu free as a Sri Lankan skilled professional or employer. Build your verified profile, showcase real work, and share your Blu Card.',
  alternates: { canonical: '/sign-up' },
  robots: { index: false, follow: true },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
