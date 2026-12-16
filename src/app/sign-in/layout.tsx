import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your Blu Professional, Employer, or Administrator account to manage your profile, Blu Card, and domestic career applications.',
  alternates: { canonical: '/sign-in' },
  robots: { index: false, follow: true },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
