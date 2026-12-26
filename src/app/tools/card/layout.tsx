import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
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

export default async function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tx = await getT();
  return (
    <>
      <ToolJsonLd
        name="Quick Digital Business Card & vCard Maker"
        description={tx('Design a printable PDF business card, QR code, and downloadable vCard contact file tailored for Sri Lankan skilled professionals.')}
        path="/tools/card"
      />
      {children}
    </>
  );
}
