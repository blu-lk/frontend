'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import type { TaxonomiesBootstrap, TradeCategoryItem } from '@/types/pro';

export type PostVisibility = 'public' | 'connections';

const pending = new Map<string, Promise<TradeCategoryItem[]>>();
export function useTrades(): TradeCategoryItem[] {
  const { locale } = useLocale();
  const [trades, setTrades] = useState<TradeCategoryItem[]>([]);
  useEffect(() => {
    let active = true;
    if (!pending.has(locale)) {
      pending.set(
        locale,
        apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap').then(
          (res) => res.categories,
          () => {
            pending.delete(locale);
            return [];
          }
        )
      );
    }
    pending.get(locale)!.then((list) => active && setTrades(list));
    return () => {
      active = false;
    };
  }, [locale]);
  return trades;
}

/** Trade and audience choices. Blogs have no audience choice because they are always public. */
export function PostOptions({
  categoryId,
  onCategory,
  visibility,
  onVisibility,
}: {
  categoryId: number | null;
  onCategory: (id: number | null) => void;
  visibility?: PostVisibility;
  onVisibility?: (value: PostVisibility) => void;
}) {
  const { tx } = useLocale();
  const trades = useTrades();
  const style =
    'min-h-[40px] max-w-[13rem] rounded-full border border-[#D2D2D7] bg-white px-3 py-2 text-xs font-semibold text-[#111318]';

  return (
    <>
      <select
        value={categoryId ?? ''}
        onChange={(e) => onCategory(e.target.value ? Number(e.target.value) : null)}
        aria-label={tx('Trade')}
        className={style}
      >
        <option value="">{tx('Add a trade (optional)')}</option>
        {trades.map((trade) => (
          <option key={trade.id} value={trade.id}>
            {trade.name}
          </option>
        ))}
      </select>
      {onVisibility && (
        <select
          value={visibility}
          onChange={(e) => onVisibility(e.target.value as PostVisibility)}
          aria-label={tx('Who can see this post')}
          className={style}
        >
          <option value="public">{tx('Everyone')}</option>
          <option value="connections">{tx('Connections only')}</option>
        </select>
      )}
    </>
  );
}

export function PhotoConsent({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  const { tx } = useLocale();
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#525866]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#0055FF]"
      />
      <span>
        {tx('I took these photos or may use them, and any people or private property shown have agreed to be shared.')}
      </span>
    </label>
  );
}
