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
        <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
          Service
        </label>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="AC servicing, plumbing, electrical, deep cleaning..."
          className="mt-0.5 w-full bg-transparent text-[15px] font-medium text-[#111318] placeholder:text-[#9CA3AF] focus:outline-none"
        />
      </div>

      <div className="hidden h-9 w-px bg-[#E5E7EB] md:block" />

      {/* Custom Interactive Location Dropdown */}
      <div ref={dropdownRef} className="relative md:w-60">
        <button
          type="button"
          onClick={() => setOpenLoc((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left transition hover:bg-[#F7F6F2] md:py-2"
        >
          <div className="min-w-0">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
              <MapPin className="h-3 w-3 text-[#0055FF]" /> Location
            </span>
            <span className="mt-0.5 block truncate text-[15px] font-medium text-[#111318]">
              {city}
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform duration-200 ${
              openLoc ? 'rotate-180 text-[#0055FF]' : ''
            }`}
          />
        </button>

        {openLoc && (
          <div className="absolute left-0 right-0 bottom-[calc(100%+12px)] z-50 w-full min-w-[270px] rounded-2xl border border-[#E5E7EB] bg-white p-2 shadow-2xl md:bottom-auto md:top-[calc(100%+12px)]">
            <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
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
                        ? 'bg-[#F7F6F2] text-[#0055FF]'
                        : 'text-[#111318] hover:bg-[#F7F6F2]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{loc.name}</div>
                      <div className="text-xs text-[#6B7280]">{loc.region}</div>
                    </div>
                    {selected && <Check className="h-4 w-4 shrink-0 text-[#0055FF]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0055FF] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0044CC]"
      >
        <Search className="h-4 w-4" />
        <span>Find a service</span>
      </button>
    </form>
  );
}
