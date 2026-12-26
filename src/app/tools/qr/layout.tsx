import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'QR Code Studio for Pros (vCard, WhatsApp, Wi-Fi)',
  description: 'Generate printable PNG, SVG, and PDF QR codes for your Blu Profile, WhatsApp contact, vCard, or job-site Wi-Fi.',
  alternates: { canonical: '/tools/qr' },
  openGraph: {
    title: 'QR Code Studio for Pros (vCard, WhatsApp, Wi-Fi) | Blu',
    description: 'Generate printable PNG, SVG, and PDF QR codes for your Blu Profile, WhatsApp contact, vCard, or job-site Wi-Fi.',
    url: '/tools/qr',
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
        name="QR Code Studio for Pros (vCard, WhatsApp, Wi-Fi)"
        description={tx('Generate printable PNG, SVG, and PDF QR codes for your Blu Profile, WhatsApp contact, vCard, or job-site Wi-Fi.')}
        path="/tools/qr"
      />
      {children}
    </>
  );
}
