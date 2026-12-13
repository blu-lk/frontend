import { Suspense } from 'react';
import type { Metadata } from 'next';
import { apiFetch } from '@/lib/api';
import type { BluCategory, BluService } from '@/types/blu';
import { ServicesExplorer } from '@/components/marketplace/ServicesExplorer';

export const metadata: Metadata = {
  title: 'Services Catalog',
  description: 'Explore verified home and professional services across Sri Lanka.',
};

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  let categories: BluCategory[] = [];
  let services: BluService[] = [];
  let total = 0;
  let totalPages = 1;

  try {
    const [catRes, svcRes] = await Promise.all([
      apiFetch<{ data: BluCategory[] }>('/api/web/categories', { token: null, revalidate: 60 }),
      apiFetch<{
        data: BluService[];
        pagination?: { total_items?: number; totalPages?: number };
      }>('/api/web/services?per_page=12&page=1', { token: null, revalidate: 60 }),
    ]);
    categories = catRes.data || [];
    services = svcRes.data || [];
    total = svcRes.pagination?.total_items ?? services.length;
    totalPages = svcRes.pagination?.totalPages ?? 1;
  } catch {
    // gracefully recover on client
  }

  return (
    <Suspense
      fallback={<div className="blu-container py-20 text-base text-[#6B7280]">Loading marketplace...</div>}
    >
      <ServicesExplorer
        initialCategories={categories}
        initialServices={services}
        initialTotal={total}
        initialTotalPages={totalPages}
      />
    </Suspense>
  );
}
