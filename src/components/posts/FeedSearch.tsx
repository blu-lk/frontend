'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { feedHref, type FeedFilters } from '@/lib/post-helpers';

export function FeedSearch({ filters }: { filters: FeedFilters }) {
  const tx = useT();
  const router = useRouter();
  const [text, setText] = useState(filters.q);
  useEffect(() => setText(filters.q), [filters.q]);

  const search = (q: string) => router.push(feedHref({ ...filters, q: q.trim() }), { scroll: false });

  return (
    <form
      role="search"
      action="/updates"
      onSubmit={(e) => {
        e.preventDefault();
        search(text);
      }}
      className="relative w-full"
    >
      {filters.kind && <input type="hidden" name="kind" value={filters.kind} />}
      {filters.category && <input type="hidden" name="category" value={filters.category} />}
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6E6E73] max-sm:hidden" aria-hidden="true" />
      <input
        type="search"
        name="q"
        value={text}
        maxLength={100}
        onChange={(e) => setText(e.target.value)}
        aria-label={tx('Search posts')}
        placeholder={tx('Search work, people or places')}
        className="min-h-[52px] w-full rounded-full border border-[#D2D2D7] bg-[#F7F6F2] pl-5 pr-24 text-base sm:pl-12 sm:pr-32 text-[#111318] placeholder:text-[#6E6E73] focus:border-[#0055FF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0055FF]/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => {
            setText('');
            if (filters.q) search('');
          }}
          aria-label={tx('Clear search')}
          className="absolute right-14 top-1/2 sm:right-[6.25rem] -translate-y-1/2 rounded-full p-2 text-[#6E6E73] hover:text-[#111318]"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 inline-flex min-h-[40px] min-w-[40px] -translate-y-1/2 items-center justify-center rounded-full bg-[#111318] text-sm font-semibold text-white hover:bg-[#2C313E] sm:px-5"
      >
        <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
        <span className="max-sm:sr-only">{tx('Search')}</span>
      </button>
    </form>
  );
}
