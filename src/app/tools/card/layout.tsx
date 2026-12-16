import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Quick Digital Business Card & vCard Maker',
  description: 'Design a printable PDF business card, QR code, and downloadable vCard contact file tailored for Sri Lankan skilled professionals.',
  alternates: { canonical: '/tools/card' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
