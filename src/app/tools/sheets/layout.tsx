import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BOQ & Material Costing Spreadsheet',
  description: 'Build material takeoffs and LKR job costing tables with live SUM, AVG, MIN, MAX formulas and CSV export in your browser.',
  alternates: { canonical: '/tools/sheets' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
