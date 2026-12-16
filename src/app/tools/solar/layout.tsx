import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Solar PV & CEB Net-Metering Sizer',
  description: 'Size rooftop solar PV arrays, inverter capacity, roof area, and estimated Sri Lanka CEB monthly bill offsets in seconds.',
  alternates: { canonical: '/tools/solar' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
