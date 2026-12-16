import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'QR Code Studio for Pros (vCard, WhatsApp, Wi-Fi)',
  description: 'Generate printable PNG, SVG, and PDF QR codes for your Blu Profile, WhatsApp contact, vCard, or job-site Wi-Fi.',
  alternates: { canonical: '/tools/qr' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
