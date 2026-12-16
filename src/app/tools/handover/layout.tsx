import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Site Inspection & Handover Checklist',
  description: 'Print-ready A4 site commissioning checklists for Sri Lankan Electrical, HVAC, Solar PV, and Plumbing professionals with WhatsApp export.',
  alternates: { canonical: '/tools/handover' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
