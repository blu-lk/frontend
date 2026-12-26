import type { Metadata } from 'next';
import { apiFetch } from '@/lib/api';
import { getT } from '@/lib/i18n-server';
import { UpdatesFeed } from '@/components/posts/UpdatesFeed';
import { WorkerDisclaimer } from '@/components/legal/WorkerDisclaimer';
import type { TaxonomiesBootstrap, WorkPostPage } from '@/types/pro';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Work Updates from Skilled Workers',
  description: 'See recent work shared by cleaners, technicians, electricians and other skilled workers across Sri Lanka.',
  alternates: { canonical: '/updates' },
};

export default async function UpdatesPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const tx = await getT();
  const requested = (await searchParams).category;
  const category = typeof requested === 'string' && /^[a-z0-9-]{1,80}$/.test(requested) ? requested : '';
  const [initial, taxonomies] = await Promise.all([
    apiFetch<WorkPostPage>(`/api/v1/posts${category ? `?category=${category}` : ''}`, { token: null, cache: 'no-store' }).catch(
      () => undefined
    ),
    apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null, cache: 'no-store' }).catch(() => null),
  ]);

  return (
    <div className="bg-[#F7F6F2]">
      <div className="blu-container max-w-2xl py-10 sm:py-14">
        <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">{tx('Work updates')}</h1>
        <p className="mt-2 text-base text-[#525866]">{tx('Recent work shared by skilled workers across Sri Lanka.')}</p>
        <UpdatesFeed initial={initial} trades={taxonomies?.categories ?? []} category={category} />
        <WorkerDisclaimer className="mt-6" />
      </div>
    </div>
  );
}
