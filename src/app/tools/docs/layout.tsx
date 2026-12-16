import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Offline Field Notes & Work Docs',
  description: 'Draft job scopes, site inspection notes, and trade specifications offline in your browser with instant print and export.',
  alternates: { canonical: '/tools/docs' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
