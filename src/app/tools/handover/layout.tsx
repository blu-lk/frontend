import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Site Inspection & Handover Checklist',
  description: 'Print-ready A4 site commissioning checklists for Sri Lankan Electrical, HVAC, Solar PV, and Plumbing professionals with WhatsApp export.',
  alternates: { canonical: '/tools/handover' },
  openGraph: {
    title: 'Site Inspection & Handover Checklist | Blu',
    description: 'Print-ready A4 site commissioning checklists for Sri Lankan Electrical, HVAC, Solar PV, and Plumbing professionals with WhatsApp export.',
    url: '/tools/handover',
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
        name="Site Inspection & Handover Checklist"
        description={tx('Print-ready A4 site commissioning checklists for Sri Lankan Electrical, HVAC, Solar PV, and Plumbing professionals with WhatsApp export.')}
        path="/tools/handover"
      />
      {children}
    </>
  );
}
