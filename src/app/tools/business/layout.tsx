import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'LKR Invoice, Quotation & Receipt Builder',
  description: 'Generate clean Sri Lankan LKR invoices, quotations, receipts, and contractor break-even estimates in your browser.',
  alternates: { canonical: '/tools/business' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
