'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { BluSelect, type BluSelectOption } from '@/components/ui/BluSelect';

const DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Galle',
  'Kurunegala',
  'Matara',
  'Jaffna',
  'Anuradhapura',
  'Ratnapura',
  'Badulla',
  'Batticaloa',
  'Trincomalee',
  'Hambantota',
  'Puttalam',
];

export function CompaniesFilterBar({
  initialQuery = '',
  initialDistrict = '',
  initialVerifiedOnly = false,
}: {
  initialQuery?: string;
  initialDistrict?: string;
  initialVerifiedOnly?: boolean;
}) {
  const tx = useT();
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [district, setDistrict] = useState(initialDistrict);
  const [verifiedOnly, setVerifiedOnly] = useState(initialVerifiedOnly);

  const districtOptions: BluSelectOption[] = [
    { value: '', label: tx('All Sri Lanka Districts') },
    ...DISTRICTS.map((d) => ({ value: d, label: tx(d) })),
  ];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (q.trim()) qs.set('q', q.trim());
    if (district) qs.set('district', district);
    if (verifiedOnly) qs.set('verified_only', '1');
    router.push(`/companies${qs.toString() ? `?${qs.toString()}` : ''}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3.5 rounded-2xl border border-blu-border bg-white p-5 shadow-sm sm:grid-cols-12 sm:items-center"
    >
      <div className="relative sm:col-span-5">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" aria-hidden="true" />
        <input
          type="text"
          name="q"
          autoComplete="off"
          aria-label={tx('Search companies and employers')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={tx('Search company name, industry, or district…')}
          className="blu-input pl-11"
        />
      </div>

      <div className="sm:col-span-3">
        <BluSelect
          ariaLabel={tx('Filter companies by district')}
          value={district}
          onChange={setDistrict}
          options={districtOptions}
          placeholder={tx('All Sri Lanka Districts')}
          theme="light"
        />
      </div>

      <label className="flex min-h-[46px] cursor-pointer items-center gap-2.5 px-2 text-sm font-semibold text-blu-ink sm:col-span-2">
        <input
          type="checkbox"
          checked={verifiedOnly}
          onChange={(e) => setVerifiedOnly(e.target.checked)}
          className="h-4 w-4 rounded accent-blu-electric"
        />
        <span>{tx('Verified only')}</span>
      </label>

      <button
        type="submit"
        className="min-h-[48px] rounded-xl bg-blu-charcoal2 px-5 py-3 text-[15px] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 sm:col-span-2"
      >
        {tx('Filter')}
      </button>
    </form>
  );
}
