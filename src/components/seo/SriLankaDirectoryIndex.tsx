import Link from 'next/link';

const PRIORITY_TRADES = [
  { slug: 'electrical-industrial-wiring', label: 'Electrical & Industrial Wiring' },
  { slug: 'hvac-refrigeration', label: 'HVAC & Refrigeration' },
  { slug: 'solar-renewable-energy', label: 'Solar PV & Renewable Energy' },
  { slug: 'plumbing-mep', label: 'Plumbing & MEP Systems' },
  { slug: 'automotive-heavy-machinery', label: 'Automotive & Heavy Machinery' },
];

const TOP_DISTRICTS = [
  { slug: 'colombo', label: 'Colombo' },
  { slug: 'gampaha', label: 'Gampaha' },
  { slug: 'kandy', label: 'Kandy' },
  { slug: 'galle', label: 'Galle' },
  { slug: 'kalutara', label: 'Kalutara' },
  { slug: 'kurunegala', label: 'Kurunegala' },
  { slug: 'matara', label: 'Matara' },
  { slug: 'jaffna', label: 'Jaffna' },
  { slug: 'puttalam', label: 'Puttalam' },
  { slug: 'ratnapura', label: 'Ratnapura' },
  { slug: 'anuradhapura', label: 'Anuradhapura' },
  { slug: 'batticaloa', label: 'Batticaloa' },
];

export function SriLankaDirectoryIndex({ mode }: { mode: 'professionals' | 'jobs' }) {
  return (
    <section
      aria-label="Browse Sri Lanka directories by trade and district"
      className="mt-16 border-t border-[#E2E4E9] pt-10"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#525866]">
            Sri Lanka Coverage
          </p>
          <h2 className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] text-[#111318]">
            {mode === 'professionals'
              ? 'Explore Skilled Trades by Sri Lankan District'
              : 'Explore Domestic Careers by Trade & District'}
          </h2>
        </div>
        <Link
          href={mode === 'professionals' ? '/categories' : '/companies'}
          className="text-xs font-semibold text-[#0055FF] hover:underline"
        >
          {mode === 'professionals' ? 'View all trade categories' : 'Browse registered employers'}
        </Link>
      </div>

      {mode === 'professionals' ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {PRIORITY_TRADES.map((trade) => (
            <div key={trade.slug}>
              <Link
                href={`/professionals/${trade.slug}`}
                className="text-xs font-bold text-[#111318] hover:text-[#0055FF]"
              >
                {trade.label}
              </Link>
              <ul className="mt-2.5 space-y-1.5">
                {TOP_DISTRICTS.slice(0, 6).map((d) => (
                  <li key={`${trade.slug}-${d.slug}`}>
                    <Link
                      href={`/professionals/${trade.slug}/${d.slug}`}
                      className="text-xs text-[#525866] transition hover:text-[#111318] hover:underline"
                    >
                      {trade.label.split(' ')[0]} in {d.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold text-[#111318]">Careers by Trade Category</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {PRIORITY_TRADES.map((trade) => (
                <Link
                  key={trade.slug}
                  href={`/jobs/category/${trade.slug}`}
                  className="text-xs text-[#525866] transition hover:text-[#111318] hover:underline"
                >
                  {trade.label} Jobs
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-[#111318]">Careers by Sri Lankan District</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {TOP_DISTRICTS.map((d) => (
                <Link
                  key={d.slug}
                  href={`/jobs/location/${d.slug}`}
                  className="text-xs text-[#525866] transition hover:text-[#111318] hover:underline"
                >
                  Skilled Jobs in {d.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
