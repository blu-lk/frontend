import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import { ALL_TRADE_SEO_PROFILES } from '@/lib/seo-trades';
import { SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';

const TOP_DISTRICTS = SRI_LANKA_DISTRICTS_GEO.slice(0, 12);

export async function SriLankaDirectoryIndex({ mode }: { mode: 'professionals' | 'jobs' }) {
  const tx = await getT();
  return (
    <section
      aria-label={tx('Browse Sri Lanka directories by trade and district')}
      className="mt-16 border-t border-blu-border pt-10"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">
            {tx('All 15 Trades · All 25 Districts of Sri Lanka')}
          </p>
          <h2 className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] text-blu-ink">
            {mode === 'professionals'
              ? tx('Find Verified Blue-Collar Workers & Technicians by Trade and District')
              : tx('Explore Skilled Trade Jobs & Apprenticeships Across Sri Lanka')}
          </h2>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          <Link href="/hardware" className="text-blu-electric hover:underline">
            {tx('Hardware Stores Near Me')}
          </Link>
          <Link
            href={mode === 'professionals' ? '/categories' : '/companies'}
            className="text-blu-electric hover:underline"
          >
            {mode === 'professionals' ? tx('All 15 Trade Categories') : tx('Registered Employers')}
          </Link>
        </div>
      </div>

      {mode === 'professionals' ? (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {ALL_TRADE_SEO_PROFILES.slice(0, 5).map((trade) => (
              <div key={trade.slug}>
                <Link
                  href={`/professionals/${trade.slug}`}
                  className="text-xs font-bold text-blu-ink hover:text-blu-electric"
                >
                  {tx(trade.workerPlural)}
                </Link>
                <ul className="mt-2.5 space-y-1.5">
                  {TOP_DISTRICTS.slice(0, 6).map((d) => (
                    <li key={`${trade.slug}-${d.slug}`}>
                      <Link
                        href={`/professionals/${trade.slug}/${d.slug}`}
                        className="text-xs text-blu-inkSecondary transition hover:text-blu-ink hover:underline"
                      >
                        {tx('{0} in {1}', [tx(trade.workerSingular), tx(d.name)])}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-blu-border pt-6">
            <p className="text-xs font-bold text-blu-ink">
              {tx('More Skilled Worker Directories Across Sri Lanka')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALL_TRADE_SEO_PROFILES.slice(5).map((trade) => (
                <Link
                  key={trade.slug}
                  href={`/professionals/${trade.slug}`}
                  className="rounded-full border border-blu-border bg-white px-3 py-1 text-xs font-semibold text-blu-inkSecondary transition hover:border-blu-electric hover:text-blu-electric"
                >
                  {tx(trade.workerPlural)}
                </Link>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold text-blu-ink">
              {tx('Domestic Skilled Jobs by Trade (All 15 Trades)')}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {ALL_TRADE_SEO_PROFILES.map((trade) => (
                <Link
                  key={trade.slug}
                  href={`/jobs/category/${trade.slug}`}
                  className="text-xs text-blu-inkSecondary transition hover:text-blu-ink hover:underline"
                >
                  {tx('{0} Jobs', [tx(trade.workerSingular)])}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-blu-ink">
              {tx('Domestic Skilled Jobs by Sri Lankan District (All 25 Districts)')}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-3.5 gap-y-2">
              {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                <Link
                  key={d.slug}
                  href={`/jobs/location/${d.slug}`}
                  className="text-xs text-blu-inkSecondary transition hover:text-blu-ink hover:underline"
                >
                  {tx('Jobs in {0}', [tx(d.name)])}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
