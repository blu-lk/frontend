'use client';

import { useRouter } from 'next/navigation';
import { useT } from '@/lib/i18n';
import { feedHref, type FeedFilters } from '@/lib/post-helpers';
import type { TradeCategoryItem } from '@/types/pro';

/** The trade list for screens too narrow to show it beside the posts. */
export function TradeSelect({ trades, filters, className = '' }: { trades: TradeCategoryItem[]; filters: FeedFilters; className?: string }) {
  const tx = useT();
  const router = useRouter();
  return (
    <label className={`flex items-center gap-3 text-sm font-semibold text-blu-inkSecondary ${className}`}>
      <span className="shrink-0">{tx('Show posts from')}</span>
      <select
        value={filters.category}
        onChange={(e) => router.push(feedHref({ ...filters, category: e.target.value }), { scroll: false })}
        className="blu-input min-w-0 flex-1 text-base font-normal sm:text-sm"
      >
        <option value="">{tx('All trades')}</option>
        {trades.map((trade) => (
          <option key={trade.id} value={trade.slug}>
            {trade.name}
          </option>
        ))}
      </select>
    </label>
  );
}
