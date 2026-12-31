import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Crew Daily Wage, Advances & Job Profit Tracker',
  description: 'Track Baas and helper daily attendance, cash advances, site expenses, net Saturday wages due, and contractor job profit in LKR with WhatsApp & PDF export.',
  alternates: { canonical: '/tools/crew' },
  openGraph: {
    title: 'Crew Daily Wage, Advances & Job Profit Tracker | BLU',
    description: 'Track trade crew daily rates, half-days, mid-week advances, site costs, and net job profit in LKR with 1-tap WhatsApp wage sheets and A4 PDF export.',
    url: '/tools/crew',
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
        name="Crew Daily Wage, Advances & Job Profit Tracker"
        description={tx('Track trade crew daily rates, half-days, mid-week advances, site costs, and net job profit in LKR with 1-tap WhatsApp wage sheets and A4 PDF export.')}
        path="/tools/crew"
      />
      {children}
    </>
  );
}
