import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Sri Lanka AC BTU, Copper Pipe & Breaker Sizer',
  description: 'Calculate Sri Lankan tropical room cooling loads in BTU, inverter AC capacity, copper pipe sizes, dedicated MCB/wire sizing, and estimated monthly CEB LKR cost.',
  alternates: { canonical: '/tools/hvac' },
  openGraph: {
    title: 'Sri Lanka AC BTU, Copper Pipe & Breaker Sizer | BLU',
    description: 'Calculate tropical room BTU cooling load, recommended Inverter AC size, copper pipe diameters, dedicated breaker/cable spec, and CEB running cost.',
    url: '/tools/hvac',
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
        name="Sri Lanka AC BTU, Copper Pipe & Breaker Sizer"
        description={tx('Calculate tropical room BTU cooling load, recommended Inverter AC size, copper pipe diameters, dedicated breaker/cable spec, and CEB running cost.')}
        path="/tools/hvac"
      />
      {children}
    </>
  );
}
