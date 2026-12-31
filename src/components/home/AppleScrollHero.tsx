'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ChevronDown, ChevronRight, MapPin, Search } from 'lucide-react';

const DISTRICTS = [
  { name: 'Colombo', sub: 'Colombo 01 to 15 & Suburbs' },
  { name: 'Dehiwala & Mt. Lavinia', sub: 'Western Province' },
  { name: 'Gampaha', sub: 'Negombo, Wattala, Kadawatha' },
  { name: 'Kandy', sub: 'Central Province' },
  { name: 'Galle', sub: 'Southern Province' },
  { name: 'Kalutara', sub: 'Panadura & Coastal Belt' },
];

export function AppleScrollHero() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('Colombo');
  const [locOpen, setLocOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLocOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = Math.min(1, Math.max(0, window.scrollY / 360));
        setProgress(p);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('search', query.trim());
    if (city) params.set('city', city);
    router.push(`/services${params.toString() ? `?${params.toString()}` : ''}`);
  }

  // Smooth Apple-style cinema frame expansion as user scrolls down
  const frameScale = 0.94 + progress * 0.06;
  const frameRadius = Math.round(32 - progress * 14);

  return (
    <section className="bg-white pt-16 pb-20 sm:pt-24 sm:pb-28">
      <div className="blu-container">
        {/* Monumental Centered Apple Studio Headline */}
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[13px] font-semibold tracking-[0.02em] text-blu-electric">
            Blu · Sri Lanka
          </p>
          <h1 className="mt-4 font-display text-[40px] font-semibold leading-[0.98] tracking-[-0.045em] text-blu-ink sm:text-[72px] lg:text-[88px]">
            Your home.
            <br />
            In good hands.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg font-normal leading-relaxed text-blu-inkMuted sm:text-[22px] sm:leading-[1.4]">
            Verified professionals for the spaces you live in. Upfront LKR rates across Colombo,
            Gampaha, Kandy, and Galle.
          </p>

          {/* Clean Apple Action Row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-full bg-blu-electric px-7 py-3.5 text-[15px] font-semibold text-white transition hover:bg-blu-electricHover"
            >
              Find a service
            </Link>
            <a
              href="#spaces"
              className="inline-flex items-center gap-1 text-[15px] font-medium text-blu-electric transition hover:underline"
            >
              Explore Blu <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Sleek Floating Spotlight Search Capsule */}
        <div className="mx-auto mt-10 max-w-[740px]">
          <form
            onSubmit={submitSearch}
            className="relative flex flex-col gap-2 rounded-3xl border border-blu-borderStrong/80 bg-white p-2 shadow-[0_14px_44px_-18px_rgba(0,0,0,0.12)] sm:flex-row sm:items-center sm:rounded-full"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2 sm:py-1">
              <Search className="h-4 w-4 shrink-0 text-blu-inkMuted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="AC servicing, electrical, deep cleaning..."
                className="min-w-0 w-full bg-transparent text-[15px] text-blu-ink placeholder:text-blu-inkMuted focus:outline-none"
              />
            </div>

            <div className="hidden h-6 w-px bg-blu-border sm:block" />

            <div ref={dropdownRef} className="relative sm:w-48">
              <button
                type="button"
                onClick={() => setLocOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 rounded-full px-4 py-2 text-left text-sm font-medium text-blu-ink transition hover:bg-blu-iceSubtle"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-blu-electric" />
                  <span className="truncate">{city}</span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-blu-inkMuted transition-transform ${
                    locOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {locOpen && (
                <div className="absolute left-0 right-0 top-[calc(100%+12px)] z-50 min-w-[250px] rounded-2xl border border-blu-border bg-white/95 p-2 shadow-2xl backdrop-blur-2xl">
                  {DISTRICTS.map((d) => {
                    const active = city === d.name;
                    return (
                      <button
                        key={d.name}
                        type="button"
                        onClick={() => {
                          setCity(d.name);
                          setLocOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                          active ? 'bg-blu-iceSubtle text-blu-electric' : 'text-blu-ink hover:bg-blu-iceSubtle'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold">{d.name}</div>
                          <div className="text-[11px] text-blu-inkMuted">{d.sub}</div>
                        </div>
                        {active && <Check className="h-4 w-4 shrink-0 text-blu-electric" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="rounded-full bg-blu-charcoal px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-black"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Pure, Unobstructed Apple Scroll-Expanding Cinema Photograph */}
      <div className="mx-auto mt-14 max-w-[1440px] px-4 sm:mt-16 sm:px-6 lg:px-8">
        <div
          style={{
            transform: `scale(${frameScale})`,
            borderRadius: `${frameRadius}px`,
            transition: 'transform 120ms ease-out, border-radius 120ms ease-out',
          }}
          className="overflow-hidden bg-blu-iceSubtle shadow-[0_32px_90px_-36px_rgba(0,0,0,0.22)] will-change-transform"
        >
          <div className="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/10] w-full">
            <img
              src="/images/studio/hero-residence.jpg"
              alt="Serene contemporary Sri Lankan residence cared for by Blu"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
