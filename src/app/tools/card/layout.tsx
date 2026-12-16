import type { Metadata } from 'next';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Quick Digital Business Card & vCard Maker',
  description: 'Design a printable PDF business card, QR code, and downloadable vCard contact file tailored for Sri Lankan skilled professionals.',
  alternates: { canonical: '/tools/card' },
  openGraph: {
    title: 'Quick Digital Business Card & vCard Maker | Blu',
    description: 'Design a printable PDF business card, QR code, and downloadable vCard contact file tailored for Sri Lankan skilled professionals.',
    url: '/tools/card',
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
        name="Quick Digital Business Card & vCard Maker"
        description="Design a printable PDF business card, QR code, and downloadable vCard contact file tailored for Sri Lankan skilled professionals."
        path="/tools/card"
      />
      {children}
    </>
  );
}
