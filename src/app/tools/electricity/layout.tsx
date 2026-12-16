import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sri Lanka CEB Electricity Bill & AC Cost Calculator',
  description: 'Calculate monthly CEB domestic electricity bills in LKR across tariff blocks and compare inverter vs non-inverter AC running costs.',
  alternates: { canonical: '/tools/electricity' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
