import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'BOQ & Material Costing Spreadsheet',
  description: 'Build material takeoffs and LKR job costing tables with live SUM, AVG, MIN, MAX formulas and CSV export in your browser.',
  alternates: { canonical: '/tools/sheets' },
  openGraph: {
    title: 'BOQ & Material Costing Spreadsheet | Blu',
    description: 'Build material takeoffs and LKR job costing tables with live SUM, AVG, MIN, MAX formulas and CSV export in your browser.',
    url: '/tools/sheets',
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
        name="BOQ & Material Costing Spreadsheet"
        description={tx('Build material takeoffs and LKR job costing tables with live SUM, AVG, MIN, MAX formulas and CSV export in your browser.')}
        path="/tools/sheets"
      />
      {children}
    </>
  );
}
