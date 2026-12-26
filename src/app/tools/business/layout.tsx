import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'LKR Invoice, Quotation & Receipt Builder',
  description: 'Generate clean Sri Lankan LKR invoices, quotations, receipts, and contractor break-even estimates in your browser.',
  alternates: { canonical: '/tools/business' },
  openGraph: {
    title: 'LKR Invoice, Quotation & Receipt Builder | Blu',
    description: 'Generate clean Sri Lankan LKR invoices, quotations, receipts, and contractor break-even estimates in your browser.',
    url: '/tools/business',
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
        name="LKR Invoice, Quotation & Receipt Builder"
        description={tx('Generate clean Sri Lankan LKR invoices, quotations, receipts, and contractor break-even estimates in your browser.')}
        path="/tools/business"
      />
      {children}
    </>
  );
}
