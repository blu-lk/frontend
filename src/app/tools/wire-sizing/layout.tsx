import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wire Gauge, MCB & Voltage Drop Sizer (BS 7671)',
  description: 'Calculate Sri Lanka 230V 1-Phase and 400V 3-Phase copper PVC cable size, MCB/MCCB breaker rating, PVC conduit size, and BS 7671 voltage drop.',
  alternates: { canonical: '/tools/wire-sizing' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
