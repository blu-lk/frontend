import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Employers & Vocational Institutes',
  description: 'Register your Sri Lankan company on Blu, post domestic skilled trade roles, verify employee affiliations, and discover NVQ-qualified professionals.',
  alternates: { canonical: '/employers' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
