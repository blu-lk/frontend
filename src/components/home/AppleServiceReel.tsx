'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatLkr } from '@/lib/api';
import { getCategoryPhoto, getServicePhoto } from '@/lib/media';
import type { BluCategory, BluService } from '@/types/blu';

interface ReelCard {
  id: string;
  eyebrow: string;
  title: string;
  meta: string;
  image: string;
  href: string;
}

const UNIQUE_REEL_PHOTOS = [
  '/images/studio/trade-cooling.jpg',
  '/images/studio/trade-cleaning.jpg',
  '/images/studio/trade-electrical.jpg',
  '/images/studio/trade-craft.jpg',
  '/images/studio/hero-residence.jpg',
  '/images/editorial/whole_room_painting_1.png',
  '/images/editorial/wooden_chair_restoration_1.png',
  '/images/editorial/how_often_should_you_repaint.png',
];

export function AppleServiceReel({
  services,
  categories,
}: {
  services: BluService[];
  categories: BluCategory[];
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const usedPhotos = new Set<string>();

  const pickDistinctPhoto = (preferred: string, idx: number): string => {
    if (!usedPhotos.has(preferred)) {
      usedPhotos.add(preferred);
      return preferred;
    }
    const alt = UNIQUE_REEL_PHOTOS.find((p) => !usedPhotos.has(p)) || UNIQUE_REEL_PHOTOS[idx % UNIQUE_REEL_PHOTOS.length];
    usedPhotos.add(alt);
    return alt;
  };

  const items: ReelCard[] =
    services.length > 0
      ? services.slice(0, 8).map((s, idx) => ({
          id: `svc-${s.id}`,
          eyebrow: s.category_name?.replace(/^Blu\s+/i, '') || 'Home Care',
          title: s.name,
          meta: s.price_format || formatLkr(s.price),
          image: pickDistinctPhoto(getServicePhoto(s.name, s.category_name, s.attchments, idx), idx),
          href: `/services/${s.id}`,
        }))
      : categories.slice(0, 8).map((cat, idx) => ({
          id: `cat-${cat.id}`,
          eyebrow: 'Blu Trade',
          title: cat.name.replace(/^Blu\s+/i, ''),
          meta:
            typeof cat.services === 'number' && cat.services > 0
              ? `${cat.services} services available`
              : 'Explore verified pros',
          image: pickDistinctPhoto(getCategoryPhoto(cat.name, cat.category_image, idx), idx),
          href: `/services?category_id=${cat.id}`,
        }));

  if (items.length === 0) return null;

  function scrollByCard(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 380, behavior: 'smooth' });
  }

  return (
    <section className="bg-white py-24 sm:py-32 lg:py-36">
      <div className="blu-container flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.04em] text-blu-ink sm:text-6xl">
            {services.length > 0 ? 'Ready to book.' : 'Get to know Blu.'}
          </h2>
          <p className="mt-3 text-lg text-blu-inkMuted">
            {services.length > 0
              ? 'Verified services with transparent Sri Lankan Rupee pricing.'
              : 'Explore specialized categories built for everyday residential care.'}
          </p>
        </div>

        <Link
          href="/services"
          className="inline-flex items-center gap-1 text-[15px] font-semibold text-blu-electric transition hover:underline shrink-0"
        >
          View full catalogue <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Apple Signature Full-Width Horizontal Snap Reel */}
      <div className="mt-12">
        <div
          ref={scrollerRef}
          className="blu-no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-[max(3rem,calc((100vw-1320px)/2+3rem))]"
        >
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group relative w-[290px] shrink-0 snap-start overflow-hidden rounded-[28px] bg-blu-charcoal aspect-[4/5] sm:w-[356px]"
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              {/* Clean Top Apple Vignette (keeps lower photography unobstructed) */}
              <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/65 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 to-transparent" />

              {/* Top Editorial Copy */}
              <div className="absolute inset-x-7 top-7 text-white">
                <div className="text-xs font-semibold tracking-[0.02em] text-white/80">
                  {item.eyebrow}
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-semibold leading-snug tracking-[-0.025em] text-white">
                  {item.title}
                </h3>
              </div>

              {/* Bottom Minimal Action Pill */}
              <div className="absolute inset-x-7 bottom-7 flex items-center justify-between text-white">
                <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md tabular-nums">
                  {item.meta}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-blu-ink transition-transform duration-300 group-hover:scale-110">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Apple-Style Circular Frosted Navigation Arrows */}
        <div className="blu-container mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Scroll left"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8E8ED] text-blu-ink transition hover:bg-blu-borderStrong"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Scroll right"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8E8ED] text-blu-ink transition hover:bg-blu-borderStrong"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
