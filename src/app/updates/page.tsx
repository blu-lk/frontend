import type { Metadata } from 'next';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { getT } from '@/lib/i18n-server';
import { feedEndpoint, feedHref, type FeedFilters } from '@/lib/post-helpers';
import { FeedSearch } from '@/components/posts/FeedSearch';
import { TradeSelect } from '@/components/posts/TradeSelect';
import { UpdatesFeed } from '@/components/posts/UpdatesFeed';
import { UpdatesRail } from '@/components/posts/UpdatesRail';
import type { TaxonomiesBootstrap, WorkPostPage } from '@/types/pro';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function readFilters(searchParams: SearchParams): Promise<FeedFilters> {
  const params = await searchParams;
  const read = (key: string) => (typeof params[key] === 'string' ? params[key].trim() : '');
  const kind = read('kind');
  return {
    q: read('q').slice(0, 100),
    kind: kind === 'update' || kind === 'before_after' || kind === 'article' ? kind : '',
    category: /^[a-z0-9-]{1,80}$/.test(read('category')) ? read('category') : '',
  };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { q } = await readFilters(searchParams);
  return {
    title: 'Work Updates from Skilled Workers',
    description: 'See recent work shared by cleaners, technicians, electricians and other skilled workers across Sri Lanka.',
    alternates: { canonical: '/updates' },
    robots: q ? { index: false } : undefined,
  };
}

export default async function UpdatesPage({ searchParams }: { searchParams: SearchParams }) {
  const tx = await getT();
  const filters = await readFilters(searchParams);
  const [initial, taxonomies] = await Promise.all([
    apiFetch<WorkPostPage>(feedEndpoint(filters), { token: null, cache: 'no-store' }).catch(() => undefined),
    apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null, cache: 'no-store' }).catch(() => null),
  ]);
  const trades = taxonomies?.categories ?? [];
  const tabs: [FeedFilters['kind'], string][] = [
    ['', tx('All')],
    ['update', tx('Updates')],
    ['before_after', tx('Before and after')],
    ['article', tx('Blogs')],
  ];

  return (
    <div className="bg-[#F7F6F2]">
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="blu-container pt-8 sm:pt-10">
          <div className="grid items-end gap-x-12 gap-y-5 pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-[#111318] sm:text-4xl">{tx('Work updates')}</h1>
              <p className="mt-1.5 text-base text-[#525866]">{tx('Recent work shared by skilled workers across Sri Lanka.')}</p>
            </div>
            {initial?.searchable && <FeedSearch filters={filters} />}
          </div>
          {initial?.searchable && (
            <nav aria-label={tx('Type of post')} className="-mx-1 flex gap-1 overflow-x-auto">
              {tabs.map(([kind, label]) => (
                <Link
                  key={kind || 'all'}
                  href={feedHref({ ...filters, kind })}
                  scroll={false}
                  aria-current={filters.kind === kind ? 'page' : undefined}
                  className={`whitespace-nowrap border-b-2 px-3 pb-3 pt-2 text-sm font-semibold ${
                    filters.kind === kind
                      ? 'border-[#0055FF] text-[#111318]'
                      : 'border-transparent text-[#525866] hover:border-[#D2D2D7] hover:text-[#111318]'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>

      <div className="blu-container grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 lg:py-8 xl:grid-cols-[230px_minmax(0,1fr)_300px]">
        <nav aria-label={tx('Trades')} className="hidden self-start xl:sticky xl:top-24 xl:block">
          <h2 className="px-3 font-display text-base font-bold text-[#111318]">{tx('Trades')}</h2>
          <ul className="mt-2 space-y-0.5">
            {[{ slug: '', name: tx('All trades') }, ...trades].map((trade) => (
              <li key={trade.slug || 'all'}>
                <Link
                  href={feedHref({ ...filters, category: trade.slug })}
                  scroll={false}
                  aria-current={filters.category === trade.slug ? 'page' : undefined}
                  className={`block rounded-lg px-3 py-2 text-sm leading-snug ${
                    filters.category === trade.slug
                      ? 'bg-white font-bold text-[#0055FF] shadow-[inset_0_0_0_1px_#E5E7EB]'
                      : 'text-[#374151] hover:bg-white hover:text-[#111318]'
                  }`}
                >
                  {trade.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mx-auto flex w-full min-w-0 max-w-[680px] flex-col gap-5">
          <TradeSelect trades={trades} filters={filters} className="xl:hidden" />
          <UpdatesFeed initial={initial} filters={filters} tradeName={trades.find((t) => t.slug === filters.category)?.name} />
        </div>

        <UpdatesRail className="mx-auto w-full max-w-[680px] self-start lg:sticky lg:top-24" />
      </div>
    </div>
  );
}
