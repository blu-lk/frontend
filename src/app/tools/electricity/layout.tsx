import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Sri Lanka CEB Electricity Bill & AC Cost Calculator',
  description: 'Calculate monthly CEB domestic electricity bills in LKR across tariff blocks and compare inverter vs non-inverter AC running costs.',
  alternates: { canonical: '/tools/electricity' },
  openGraph: {
    title: 'Sri Lanka CEB Electricity Bill & AC Cost Calculator | Blu',
    description: 'Calculate monthly CEB domestic electricity bills in LKR across tariff blocks and compare inverter vs non-inverter AC running costs.',
    url: '/tools/electricity',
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
        name="Sri Lanka CEB Electricity Bill & AC Cost Calculator"
        description={tx('Calculate monthly CEB domestic electricity bills in LKR across tariff blocks and compare inverter vs non-inverter AC running costs.')}
        path="/tools/electricity"
      />
      {children}
    </>
  );
}
