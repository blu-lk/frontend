import type { Metadata } from 'next';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Solar PV & CEB Net-Metering Sizer',
  description: 'Size rooftop solar PV arrays, inverter capacity, roof area, and estimated Sri Lanka CEB monthly bill offsets in seconds.',
  alternates: { canonical: '/tools/solar' },
  openGraph: {
    title: 'Solar PV & CEB Net-Metering Sizer | Blu',
    description: 'Size rooftop solar PV arrays, inverter capacity, roof area, and estimated Sri Lanka CEB monthly bill offsets in seconds.',
    url: '/tools/solar',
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
        name="Solar PV & CEB Net-Metering Sizer"
        description="Size rooftop solar PV arrays, inverter capacity, roof area, and estimated Sri Lanka CEB monthly bill offsets in seconds."
        path="/tools/solar"
      />
      {children}
    </>
  );
}
