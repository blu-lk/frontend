import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Job Completion & Warranty Certificate Generator',
  description: 'Create signed A4 PDF job completion and workmanship warranty certificates in LKR with dual technician and client signatures.',
  alternates: { canonical: '/tools/warranty' },
};

export default function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
