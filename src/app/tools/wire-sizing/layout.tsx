import type { Metadata } from 'next';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Wire Gauge, MCB & Voltage Drop Sizer (BS 7671)',
  description: 'Calculate Sri Lanka 230V 1-Phase and 400V 3-Phase copper PVC cable size, MCB/MCCB breaker rating, PVC conduit size, and BS 7671 voltage drop.',
  alternates: { canonical: '/tools/wire-sizing' },
  openGraph: {
    title: 'Wire Gauge, MCB & Voltage Drop Sizer (BS 7671) | Blu',
    description: 'Calculate Sri Lanka 230V 1-Phase and 400V 3-Phase copper PVC cable size, MCB/MCCB breaker rating, PVC conduit size, and BS 7671 voltage drop.',
    url: '/tools/wire-sizing',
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
        name="Wire Gauge, MCB & Voltage Drop Sizer (BS 7671)"
        description="Calculate Sri Lanka 230V 1-Phase and 400V 3-Phase copper PVC cable size, MCB/MCCB breaker rating, PVC conduit size, and BS 7671 voltage drop."
        path="/tools/wire-sizing"
      />
      {children}
    </>
  );
}
