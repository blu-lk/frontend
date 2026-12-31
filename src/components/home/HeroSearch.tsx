'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronDown, MapPin, Search } from 'lucide-react';

const LOCATIONS = [
  { name: 'Colombo', region: 'Colombo 01 to 15 & Suburbs' },
  { name: 'Dehiwala & Mt. Lavinia', region: 'Western Province' },
  { name: 'Gampaha', region: 'Negombo, Kadawatha, Wattala' },
  { name: 'Kandy', region: 'Central Province' },
  { name: 'Galle', region: 'Southern Province' },
  { name: 'Kalutara', region: 'Panadura & Coastal Belt' },
  { name: 'Kurunegala', region: 'North Western Province' },
];

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('Colombo');
  const [openLoc, setOpenLoc] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenLoc(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('search', query.trim());
    if (city) params.set('city', city);
    router.push(`/services${params.toString() ? `?${params.toString()}` : ''}`);
  }

  return (
    <form
      onSubmit={submit}
      className="relative flex flex-col rounded-2xl border border-white/15 bg-white p-2 shadow-blu-elevated md:flex-row md:items-center"
    >
      {/* Service Query */}
      <div className="flex-1 px-4 py-2.5 md:py-2">
        <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
          Service
        </label>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="AC servicing, plumbing, electrical, deep cleaning..."
          className="mt-0.5 w-full bg-transparent text-[15px] font-medium text-blu-ink placeholder:text-blu-darkMuted focus:outline-none"
        />
      </div>

      <div className="hidden h-9 w-px bg-blu-border md:block" />

      {/* Custom Interactive Location Dropdown */}
      <div ref={dropdownRef} className="relative md:w-60">
        <button
          type="button"
          onClick={() => setOpenLoc((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left transition hover:bg-blu-warm md:py-2"
        >
          <div className="min-w-0">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
              <MapPin className="h-3 w-3 text-blu-electric" /> Location
            </span>
            <span className="mt-0.5 block truncate text-[15px] font-medium text-blu-ink">
              {city}
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-blu-inkMuted transition-transform duration-200 ${
              openLoc ? 'rotate-180 text-blu-electric' : ''
            }`}
          />
        </button>

        {openLoc && (
          <div className="absolute left-0 right-0 bottom-[calc(100%+12px)] z-50 w-full min-w-[270px] rounded-2xl border border-blu-border bg-white p-2 shadow-2xl md:bottom-auto md:top-[calc(100%+12px)]">
            <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
              Sri Lanka Service Areas
            </div>
            <div className="max-h-64 overflow-y-auto space-y-0.5">
              {LOCATIONS.map((loc) => {
                const selected = city === loc.name;
                return (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() => {
                      setCity(loc.name);
                      setOpenLoc(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                      selected
                        ? 'bg-blu-warm text-blu-electric'
                        : 'text-blu-ink hover:bg-blu-warm'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{loc.name}</div>
                      <div className="text-xs text-blu-inkMuted">{loc.region}</div>
                    </div>
                    {selected && <Check className="h-4 w-4 shrink-0 text-blu-electric" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blu-electric px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blu-electricHover"
      >
        <Search className="h-4 w-4" />
        <span>Find a service</span>
      </button>
    </form>
  );
}
