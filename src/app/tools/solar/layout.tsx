import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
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

export default async function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tx = await getT();
  return (
    <>
      <ToolJsonLd
        name="Solar PV & CEB Net-Metering Sizer"
        description={tx('Size rooftop solar PV arrays, inverter capacity, roof area, and estimated Sri Lanka CEB monthly bill offsets in seconds.')}
        path="/tools/solar"
      />
      {children}
    </>
  );
}
