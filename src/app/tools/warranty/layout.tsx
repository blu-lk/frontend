import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Job Completion & Warranty Certificate Generator',
  description: 'Create signed A4 PDF job completion and workmanship warranty certificates in LKR with dual technician and client signatures.',
  alternates: { canonical: '/tools/warranty' },
  openGraph: {
    title: 'Job Completion & Warranty Certificate Generator | Blu',
    description: 'Create signed A4 PDF job completion and workmanship warranty certificates in LKR with dual technician and client signatures.',
    url: '/tools/warranty',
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
        name="Job Completion & Warranty Certificate Generator"
        description={tx('Create signed A4 PDF job completion and workmanship warranty certificates in LKR with dual technician and client signatures.')}
        path="/tools/warranty"
      />
      {children}
    </>
  );
}
