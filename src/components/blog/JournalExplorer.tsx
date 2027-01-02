'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Search, X } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { topicInfo, type JournalItem, type JournalTopic } from '@/lib/journal';

const FIRST_PAGE = 7;

export function JournalExplorer({
  items,
  initialTopic: _initialTopic,
}: {
  items: JournalItem[];
  initialTopic?: JournalTopic | '';
}) {
  const tx = useT();
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = items.filter((item) => {
    if (words.length === 0) return true;
    const text = `${item.title} ${tx(topicInfo(item.topic).label)} ${item.text}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const filtered = words.length > 0;
  const featured = filtered ? null : results[0];
  const cards = featured ? results.slice(1) : results;
  const limit = filtered || showAll ? cards.length : FIRST_PAGE - 1;

  return (
    <>
      {/* Clean Single Search Bar (No Cluttered Topic Filter Chips) */}
      <div className="blu-bento-card p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted"
              aria-hidden="true"
            />
            <input
              type="text"
              name="q"
              autoComplete="off"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={tx('Search BLU Journal articles')}
              placeholder={tx('Search guides by trade, topic, safety check, or keyword…')}
              className="blu-input pl-11 pr-11"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={tx('Clear search')}
                className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-blu-inkMuted transition-colors duration-150 hover:bg-blu-warm hover:text-blu-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className="flex shrink-0 items-center justify-between gap-3 px-2 text-xs font-semibold text-blu-inkSecondary sm:justify-end"
            role="status"
            aria-live="polite"
          >
            <span className="tabular-nums">
              <strong className="text-blu-ink">{results.length}</strong>{' '}
              {results.length === 1 ? tx('guide') : tx('guides')}
            </span>
            {filtered && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-sm text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                {tx('Reset')}
              </button>
            )}
          </div>
        </div>
      </div>

      {results.length === 0 && (
        <div className="blu-bento-card mt-6 p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-blu-inkMuted" aria-hidden="true" />
          <p className="mt-4 font-display text-lg font-bold text-blu-ink">
            {tx('No articles match your search.')}
          </p>
          <p className="mt-1.5 text-sm text-blu-inkSecondary">
            {tx('Try another keyword such as electrical, AC, solar, plumbing, or quotations.')}
          </p>
          <button type="button" onClick={() => setQuery('')} className="blu-btn-outline mt-5">
            {tx('Show all articles')}
          </button>
        </div>
      )}

      {/* Featured Editorial Story Spotlight Card */}
      {featured && (
        <Link
          href={`/blog/${featured.id}`}
          className="blu-bento-card blu-bento-card-interactive group mt-6 grid overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 lg:grid-cols-12"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-blu-charcoal lg:col-span-7 lg:aspect-auto">
            <img
              src={featured.photo.src}
              alt=""
              width={960}
              height={600}
              className="blu-img-zoom h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blu-inkMuted">
                <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[11px] font-bold text-blu-electric">
                  {tx('Featured Guide')}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('{0} min read', [featured.minutes])}
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl font-extrabold leading-[1.15] tracking-[-0.03em] text-blu-ink transition-colors duration-150 group-hover:text-blu-electric sm:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-blu-inkSecondary sm:text-[15px]">
                {featured.preview}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-blu-border/80 pt-4 text-sm font-semibold text-blu-electric">
              <span>{tx('Read full guide')}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </Link>
      )}

      {/* Elevated Editorial Bento Card Grid */}
      {cards.length > 0 && (
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((item, index) => (
            <Link
              key={item.id}
              href={`/blog/${item.id}`}
              className={`blu-bento-card blu-bento-card-interactive group flex-col justify-between overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 ${
                index < limit ? 'flex' : 'hidden'
              }`}
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-blu-charcoal">
                  <img
                    src={item.photo.small}
                    alt=""
                    width={640}
                    height={400}
                    loading="lazy"
                    className="blu-img-zoom h-full w-full object-cover"
                  />
                </div>

                <div className="p-5 sm:p-6">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-blu-inkMuted">
                    <Clock className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                    {tx('{0} min read', [item.minutes])}
                  </p>
                  <h3 className="mt-2 line-clamp-3 break-words font-display text-lg font-bold leading-snug text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-blu-inkSecondary">
                    {item.preview}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-blu-border/70 px-5 py-3.5 text-xs font-semibold text-blu-electric sm:px-6">
                <span>{tx('Read story')}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      {cards.length > limit && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-blu-borderStrong bg-white px-6 py-2.5 text-sm font-semibold text-blu-ink shadow-sm transition-[border-color,color,transform] duration-150 hover:border-blu-electric hover:text-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
          >
            {tx('Show {0} more articles', [cards.length - limit])}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
