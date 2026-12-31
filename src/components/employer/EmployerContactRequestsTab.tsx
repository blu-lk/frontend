'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Mail, Phone } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useT } from '@/lib/i18n';

interface SentContactRequest {
  id: number;
  status: 'pending' | 'accepted' | 'declined';
  message: string;
  created_at?: string | null;
  professional?: { name: string; headline?: string | null; slug?: string | null } | null;
  contact?: { phone?: string | null; email?: string | null } | null;
}

const BADGES: Record<SentContactRequest['status'], string> = {
  pending: 'bg-amber-50 text-amber-800',
  accepted: 'bg-emerald-50 text-emerald-700',
  declined: 'bg-blu-iceSubtle text-blu-inkMuted',
};

export function EmployerContactRequestsTab({ companyId }: { companyId: number }) {
  const tx = useT();
  const [requests, setRequests] = useState<SentContactRequest[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let current = true;
    setLoading(true);
    setErr('');
    apiFetch<{ contact_requests: SentContactRequest[]; meta: { last_page: number } }>(
      `/api/v1/companies/${companyId}/contact-requests?page=${page}`
    )
      .then((res) => {
        if (!current) return;
        setRequests((prev) => (page === 1 ? res.contact_requests : [...prev, ...res.contact_requests]));
        setLastPage(res.meta.last_page);
      })
      .catch((e) => current && setErr(e instanceof Error ? e.message : tx('Action failed.')))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [companyId, page, tx]);

  return (
    <div className="space-y-4 rounded-2xl border border-blu-border bg-white p-6">
      <div>
        <h2 className="font-display text-base font-bold text-blu-ink">{tx('Contact Requests')}</h2>
        <p className="text-xs text-blu-inkMuted">
          {tx('People you asked to contact. Their phone number and email appear here after they accept.')}
        </p>
      </div>
      {err && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {err}
        </p>
      )}
      {!loading && !err && requests.length === 0 && (
        <p className="text-xs text-blu-inkMuted">
          {tx('You have not sent any contact requests yet. Find people in Talent Discovery.')}
        </p>
      )}
      <div className="divide-y divide-blu-iceSubtle">
        {requests.map((r) => (
          <div key={r.id} className="space-y-2 py-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                {r.professional?.slug ? (
                  <Link
                    href={`/in/${r.professional.slug}`}
                    target="_blank"
                    className="font-display text-sm font-bold text-blu-ink hover:text-blu-electric"
                  >
                    {r.professional.name}
                  </Link>
                ) : (
                  <p className="font-display text-sm font-bold text-blu-ink">
                    {r.professional?.name || tx('Professional')}
                  </p>
                )}
                {r.professional?.headline && <p className="text-blu-inkSecondary">{r.professional.headline}</p>}
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${BADGES[r.status]}`}>
                {tx(r.status)}
              </span>
            </div>
            <p className="break-words text-blu-inkSecondary">{r.message}</p>
            {r.contact && (
              <div className="flex flex-wrap gap-2">
                {r.contact.phone && (
                  <a
                    href={`tel:${r.contact.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blu-borderStrong px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-electric hover:text-blu-electric"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {r.contact.phone}
                  </a>
                )}
                {r.contact.email && (
                  <a
                    href={`mailto:${r.contact.email}`}
                    className="inline-flex items-center gap-1.5 break-all rounded-full border border-blu-borderStrong px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-electric hover:text-blu-electric"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    {r.contact.email}
                  </a>
                )}
              </div>
            )}
            {r.status === 'accepted' && !r.contact && (
              <p className="text-blu-inkMuted">
                {tx('Accepted before contact sharing was available. Send a new request to see their details.')}
              </p>
            )}
          </div>
        ))}
      </div>
      {loading && <p className="text-xs text-blu-inkMuted">{tx('Loading...')}</p>}
      {!loading && page < lastPage && (
        <button
          type="button"
          onClick={() => setPage((p) => p + 1)}
          className="rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold text-blu-ink"
        >
          {tx('Show more')}
        </button>
      )}
    </div>
  );
}
