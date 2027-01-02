'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { BluCategory } from '@/types/blu';

interface TradeShowcaseItem {
  id: string;
  label: string;
  headline: string;
  description: string;
  image: string;
  searchTerm: string;
  matchRegex: RegExp;
}

const TRADES: TradeShowcaseItem[] = [
  {
    id: 'cooling',
    label: 'Cooling & AC',
    headline: 'Whisper-quiet comfort, maintained on schedule.',
    description:
      'Preventive split and inverter AC servicing, deep coil cleaning, gas top-ups, and diagnostics tailored for Sri Lanka’s tropical climate.',
    image: '/images/studio/trade-cooling.jpg',
    searchTerm: 'AC',
    matchRegex: /appliance|ac|cool|hvac/i,
  },
  {
    id: 'electrical',
    label: 'Electrical & Lighting',
    headline: 'Precision wiring and architectural light.',
    description:
      'Fault tracing, distribution board upgrades, earth-leakage safety checks, and minimalist indoor or exterior fixture installations.',
    image: '/images/studio/trade-electrical.jpg',
    searchTerm: 'Electrical',
    matchRegex: /electr|repair|handy/i,
  },
  {
    id: 'cleaning',
    label: 'Deep Cleaning',
    headline: 'Every surface restored to daylight clarity.',
    description:
      'Detailed residential deep cleaning, kitchen and bathroom sanitization, apartment move-in prep, and post-renovation care.',
    image: '/images/studio/trade-cleaning.jpg',
    searchTerm: 'Cleaning',
    matchRegex: /clean|hygiene/i,
  },
  {
    id: 'craft',
    label: 'Plumbing & Craft',
    headline: 'Quiet craftsmanship down to the last fixture.',
    description:
      'Leak detection, bathroom fittings, pressure pumps, carpentry repairs, and general home maintenance handled cleanly and thoroughly.',
    image: '/images/studio/trade-craft.jpg',
    searchTerm: 'Plumbing',
    matchRegex: /plumb|repair|carp|paint|handy/i,
  },
];

export function InteractiveSpaceStage({ categories }: { categories: BluCategory[] }) {
  const [activeId, setActiveId] = useState<string>(TRADES[0].id);
  const current = TRADES.find((t) => t.id === activeId) ?? TRADES[0];

  const matchedCategory = categories.find((c) => current.matchRegex.test(c.name));
  const exploreHref = matchedCategory
    ? `/services?category_id=${matchedCategory.id}`
    : `/services?search=${encodeURIComponent(current.searchTerm)}`;

  return (
    <section id="spaces" className="bg-blu-iceSubtle py-24 sm:py-32 lg:py-36">
      <div className="blu-container">
        {/* Clean Centered Apple Headline */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.04em] text-blu-ink sm:text-6xl">
            Every trade. Mastered.
          </h2>
          <p className="mt-4 text-lg text-blu-inkMuted sm:text-xl">
            Choose a discipline to see how Blu cares for modern Sri Lankan homes.
          </p>

          {/* Apple-Style Segmented Control */}
          <div className="mt-10 flex justify-center">
            <div
              role="tablist"
              aria-label="Home service disciplines"
              className="blu-no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[#E8E8ED] p-1.5"
            >
              {TRADES.map((trade) => {
                const active = trade.id === activeId;
                return (
                  <button
                    key={trade.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setActiveId(trade.id)}
                    className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 ${
                      active
                        ? 'bg-blu-charcoal text-white shadow-sm'
                        : 'text-blu-ink/70 hover:text-blu-ink'
                    }`}
                  >
                    {trade.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Cross-Fading Full-Bleed Studio Photograph */}
        <div className="mt-12 overflow-hidden rounded-[28px] bg-white shadow-[0_24px_70px_-30px_rgba(0,0,0,0.16)]">
          <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-blu-charcoal">
            {TRADES.map((trade) => {
              const visible = trade.id === activeId;
              return (
                <img
                  key={trade.id}
                  src={trade.image}
                  alt={trade.label}
                  className={`absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity ${
                    visible
                      ? 'scale-100 opacity-100'
                      : 'pointer-events-none scale-[1.03] opacity-0 motion-reduce:scale-100'
                  }`}
                />
              );
            })}
          </div>

          {/* Clean Borderless White Studio Caption Strip Below Photo */}
          <div className="grid items-center gap-6 bg-white px-7 py-8 sm:px-12 sm:py-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-blu-ink sm:text-[28px]">
                {current.headline}
              </h3>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15.5px] leading-relaxed text-blu-inkMuted">
                {current.description}
              </p>
            </div>
            <div className="lg:col-span-2 lg:text-right">
              <Link
                href={exploreHref}
                className="inline-flex items-center gap-1 text-[15px] font-semibold text-blu-electric transition hover:underline"
              >
                Explore <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
