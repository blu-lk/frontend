import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Blu Sri Lanka',
  description: 'Reach Blu support in Colombo for professional profiles, employer onboarding, hardware supplier listings, or verification inquiries.',
  alternates: { canonical: '/contact' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
