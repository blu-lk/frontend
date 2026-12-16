import type { Metadata } from 'next';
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

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ToolJsonLd
        name="LKR Invoice, Quotation & Receipt Builder"
        description="Generate clean Sri Lankan LKR invoices, quotations, receipts, and contractor break-even estimates in your browser."
        path="/tools/business"
      />
      {children}
    </>
  );
}
