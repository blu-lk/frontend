import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Offline Field Notes & Work Docs',
  description: 'Draft job scopes, site inspection notes, and trade specifications offline in your browser with instant print and export.',
  alternates: { canonical: '/tools/docs' },
  openGraph: {
    title: 'Offline Field Notes & Work Docs | Blu',
    description: 'Draft job scopes, site inspection notes, and trade specifications offline in your browser with instant print and export.',
    url: '/tools/docs',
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
        name="Offline Field Notes & Work Docs"
        description={tx('Draft job scopes, site inspection notes, and trade specifications offline in your browser with instant print and export.')}
        path="/tools/docs"
      />
      {children}
    </>
  );
}
