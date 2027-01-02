'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Search, X } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { JOURNAL_TOPICS, topicInfo, type JournalItem, type JournalTopic } from '@/lib/journal';

const FIRST_PAGE = 7;

export function JournalExplorer({
  items,
  initialTopic,
}: {
  items: JournalItem[];
  initialTopic: JournalTopic | '';
}) {
  const tx = useT();
  const [topic, setTopic] = useState<JournalTopic | ''>(initialTopic);
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const chips = useRef<HTMLDivElement>(null);

  // On phones the topics scroll sideways, so a topic opened from a link may start out of sight.
  useEffect(() => {
    const row = chips.current;
    const active = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && active) row.scrollLeft = active.offsetLeft - row.offsetLeft - 20;
  }, []);

  const topics = JOURNAL_TOPICS.filter(({ id }) => items.some((item) => item.topic === id));
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = items.filter((item) => {
    if (topic && item.topic !== topic) return false;
    const text = `${item.title} ${tx(topicInfo(item.topic).label)} ${item.text}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const filtered = Boolean(topic || words.length);
  const featured = filtered ? null : results[0];
  const cards = featured ? results.slice(1) : results;
  const limit = filtered || showAll ? cards.length : FIRST_PAGE - 1;

  function choose(next: JournalTopic | '') {
    setTopic(next);
    window.history.replaceState(null, '', next ? `/blog?topic=${next}` : '/blog');
  }

  const chip = (active: boolean) =>
    `inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-4 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 sm:text-sm ${
      active
        ? 'border-blu-charcoal bg-blu-charcoal text-white'
        : 'border-blu-border bg-blu-warm/60 text-blu-inkSecondary hover:border-blu-ink hover:bg-white hover:text-blu-ink'
    }`;

  return (
    <>
      {/* Elevated Architectural Filter Bar matching Companies & Careers */}
      <div className="rounded-panel border border-blu-border bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row-reverse lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-80 lg:shrink-0">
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
              aria-label={tx('Search articles')}
              placeholder={tx('Search guides, electrical, AC, quotes…')}
              className="blu-input pl-11 pr-11"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={tx('Clear search')}
                className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-blu-inkMuted transition-colors duration-150 hover:text-blu-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            ref={chips}
            role="group"
            aria-label={tx('Topics')}
            className="flex flex-wrap gap-2 py-0.5"
          >
            <button type="button" aria-pressed={!topic} onClick={() => choose('')} className={chip(!topic)}>
              {tx('All Topics')}
            </button>
            {topics.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={topic === id}
                onClick={() => choose(id)}
                className={chip(topic === id)}
              >
                {tx(label)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-blu-inkSecondary" role="status" aria-live="polite">
        <span>
          <strong className="text-blu-ink tabular-nums">{results.length}</strong>{' '}
          {results.length === 1 ? tx('published guide') : tx('published guides')}
        </span>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              choose('');
            }}
            className="rounded-sm text-xs font-semibold text-blu-electric hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            {tx('Reset filters')}
          </button>
        )}
      </div>

      {results.length === 0 && (
        <div className="mt-6 rounded-panel border border-blu-border bg-white p-12 text-center shadow-sm">
          <BookOpen className="mx-auto h-10 w-10 text-blu-darkMuted" aria-hidden="true" />
          <p className="mt-4 font-display text-lg font-bold text-blu-ink">
            {tx('No articles match your search.')}
          </p>
          <p className="mt-1.5 text-sm text-blu-inkSecondary">
            {tx('Try another keyword or switch back to all BLU Journal topics.')}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              choose('');
            }}
            className="blu-btn-outline mt-5"
          >
            {tx('Show all articles')}
          </button>
        </div>
      )}

      {/* Featured Editorial Story Spotlight Card */}
      {featured && (
        <Link
          href={`/blog/${featured.id}`}
          className="blu-hover-lift group mt-6 grid overflow-hidden rounded-panel border border-blu-border bg-white shadow-sm transition-[border-color,box-shadow] duration-150 hover:border-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 lg:grid-cols-12"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-blu-charcoal lg:col-span-7 lg:aspect-auto">
            <img
              src={featured.photo.src}
              alt=""
              width={960}
              height={600}
              className="blu-img-zoom h-full w-full object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-blu-charcoal/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              {tx(topicInfo(featured.topic).label)}
            </span>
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
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
            </div>
          </div>
        </Link>
      )}

      {/* Elevated Editorial Card Grid */}
      {cards.length > 0 && (
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((item, index) => (
            <Link
              key={item.id}
              href={`/blog/${item.id}`}
              className={`blu-hover-lift group flex-col justify-between overflow-hidden rounded-2xl border border-blu-border bg-white shadow-sm transition-[border-color,box-shadow] duration-150 hover:border-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 ${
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
                  <span className="absolute left-3 top-3 rounded-full bg-blu-charcoal/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                    {tx(topicInfo(item.topic).label)}
                  </span>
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
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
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
