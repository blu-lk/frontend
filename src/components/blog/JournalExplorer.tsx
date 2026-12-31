'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import { useT } from '@/lib/i18n';
import { JOURNAL_TOPICS, topicInfo, type JournalItem, type JournalTopic } from '@/lib/journal';

const FIRST_PAGE = 7;

export function JournalExplorer({ items, initialTopic }: { items: JournalItem[]; initialTopic: JournalTopic | '' }) {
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
    `inline-flex min-h-[44px] shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 ${
      active
        ? 'border-blu-ink bg-blu-charcoal text-white'
        : 'border-[#D5D9E0] bg-white text-blu-inkSecondary hover:border-blu-ink'
    }`;

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row-reverse lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72 lg:shrink-0">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" aria-hidden="true" />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={tx('Search articles')}
            placeholder={tx('Search articles')}
            className="h-12 w-full rounded-full border border-[#D5D9E0] bg-white pl-11 pr-12 text-base text-blu-ink placeholder:text-blu-inkMuted focus:border-blu-electric focus:outline-none focus:ring-2 focus:ring-blu-electric/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={tx('Clear search')}
              className="absolute right-0.5 top-0.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-blu-inkMuted hover:text-blu-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <div
          ref={chips}
          role="group"
          aria-label={tx('Topics')}
          className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          <button type="button" aria-pressed={!topic} onClick={() => choose('')} className={chip(!topic)}>
            {tx('All')}
          </button>
          {topics.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={topic === id} onClick={() => choose(id)} className={chip(topic === id)}>
              {tx(label)}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status">
        {filtered ? tx('{0} articles found', [results.length]) : ''}
      </p>

      {results.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-base font-semibold text-blu-ink">{tx('No articles match your search.')}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              choose('');
            }}
            className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-blu-electric hover:underline"
          >
            {tx('Show all articles')}
          </button>
        </div>
      )}

      {featured && (
        <Link
          href={`/blog/${featured.id}`}
          className="group mt-8 grid items-center gap-5 lg:mt-10 lg:grid-cols-12 lg:gap-12"
        >
          <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl bg-blu-warm lg:col-span-7">
            <img
              src={featured.photo.src}
              alt=""
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02] motion-reduce:transition-none"
            />
          </div>
          <div className="lg:col-span-5">
            <Meta item={featured} />
            <h2 className="mt-2 font-display text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-blu-ink transition group-hover:text-blu-electric sm:text-4xl">
              {featured.title}
            </h2>
            <p className="mt-3 line-clamp-3 text-[15.5px] leading-relaxed text-blu-inkSecondary">{featured.preview}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blu-electric">
              {tx('Read story')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </Link>
      )}

      {cards.length > 0 && (
        <div className="mt-8 grid border-t border-blu-border sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 sm:border-t-0 lg:mt-14 lg:grid-cols-3">
          {cards.map((item, index) => (
            <Link
              key={item.id}
              href={`/blog/${item.id}`}
              className={`group gap-4 border-b border-blu-border py-4 sm:flex-col sm:gap-0 sm:border-b-0 sm:py-0 ${
                index < limit ? 'flex' : 'hidden'
              }`}
            >
              <div className="aspect-square h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-blu-warm sm:aspect-[16/10] sm:h-auto sm:w-full">
                <img
                  src={item.photo.small}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <div className="min-w-0 sm:mt-4">
                <Meta item={item} />
                <h3 className="mt-1 line-clamp-3 break-words font-display text-base font-semibold leading-snug text-blu-ink transition group-hover:text-blu-electric sm:mt-1.5 sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-2 hidden text-sm leading-relaxed text-blu-inkSecondary sm:line-clamp-2">{item.preview}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {cards.length > limit && (
        <div className="mt-8 text-center lg:mt-12">
          <button type="button" onClick={() => setShowAll(true)} className="blu-btn-outline">
            {tx('Show {0} more articles', [cards.length - limit])}
          </button>
        </div>
      )}
    </>
  );
}

function Meta({ item }: { item: JournalItem }) {
  const tx = useT();
  return (
    <p className="text-[13px] text-blu-inkMuted">
      <span className="font-semibold text-blu-electric">{tx(topicInfo(item.topic).label)}</span>
      {' · '}
      {tx('{0} min read', [item.minutes])}
    </p>
  );
}
