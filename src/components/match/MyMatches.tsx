'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FolderPlus, Loader2, MessageCircle, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { jobPlace, lkrRange, statusLabel } from '@/lib/match';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MatchCelebrationDrawer } from '@/components/match/MatchCelebrationDrawer';
import type { ProMatch } from '@/types/match';

const secondaryClass =
  'inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-blu-borderStrong bg-white px-4 text-center text-sm font-semibold text-blu-ink transition hover:border-blu-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric';

export function MyMatches({ onFindJobs }: { onFindJobs: () => void }) {
  const tx = useT();
  const [matches, setMatches] = useState<ProMatch[] | null>(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);

  const load = useCallback(() => {
    setError('');
    apiFetch<{ matches: ProMatch[] }>('/api/v1/match/my-matches').then(
      (res) => setMatches(res.matches),
      (e) => setError(e instanceof Error ? e.message : tx('Unable to load your matches.'))
    );
  }, [tx]);
  useEffect(load, [load]);

  const closeDrawer = useCallback(() => setOpenId(null), []);

  if (error) {
    return (
      <div className="rounded-panel border border-blu-border bg-white p-8 text-center">
        <p className="text-sm text-blu-inkSecondary">{error}</p>
        <Button variant="outline" className="mt-4" onClick={load}>
          {tx('Try again')}
        </Button>
      </div>
    );
  }
  if (!matches) return <Loader2 className="mx-auto my-16 h-6 w-6 animate-spin text-blu-inkMuted" aria-label={tx('Loading')} />;
  if (matches.length === 0) {
    return (
      <div className="rounded-panel border border-blu-border bg-white px-6 py-12 text-center">
        <h2 className="type-title text-blu-ink">{tx('No matches yet')}</h2>
        <p className="mt-2 text-sm text-blu-inkSecondary">{tx('Swipe right on a job and it shows up here with the client’s number.')}</p>
        <Button className="mt-6" onClick={onFindJobs}>
          {tx('Swipe Open Jobs')}
        </Button>
      </div>
    );
  }

  const open = matches.find((m) => m.swipe_id === openId);
  return (
    <>
      <ul className="grid gap-4 lg:grid-cols-2">
        {matches.map((m) => {
          const quote = lkrRange(m.quote_min_lkr, m.quote_max_lkr, tx);
          const warranty = new URLSearchParams({
            client: m.client_name || '',
            job: m.request.title,
            district: m.request.district,
            days: '90',
            ref: m.request.reference_code,
            match: String(m.swipe_id),
          });
          const portfolio = new URLSearchParams({ tab: 'portfolio', prefill_title: m.request.title, prefill_district: m.request.district });
          return (
            <li key={m.swipe_id} className="flex flex-col rounded-panel border border-blu-border bg-white p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{statusLabel(m.request, tx)}</Badge>
                {m.is_selected && <Badge variant="identity">{tx('The client chose you')}</Badge>}
                <span className="ml-auto font-mono text-xs text-blu-inkMuted">{m.request.reference_code}</span>
              </div>
              <h3 className="type-title mt-3 break-words text-blu-ink">{m.request.title}</h3>
              <p className="mt-1 text-sm text-blu-inkSecondary">
                {[m.client_name, jobPlace(m.request, tx)].filter(Boolean).join(' · ')}
              </p>
              {(quote || m.availability_note) && (
                <p className="mt-2 text-sm tabular-nums text-blu-inkSecondary">
                  {tx('Your quote:')} {[quote, m.availability_note].filter(Boolean).join(' · ')}
                </p>
              )}

              <div className="mt-auto pt-5">
                {m.whatsapp_message ? (
                  <button
                    type="button"
                    onClick={() => setOpenId(m.swipe_id)}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 text-[15px] font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    {m.whatsapp_clicked_at ? tx('Follow Up on WhatsApp') : tx('Send Quote on WhatsApp')}
                  </button>
                ) : (
                  <p className="rounded-xl bg-blu-warm p-3 text-sm text-blu-inkSecondary">{tx('Contact details for this job are no longer available.')}</p>
                )}
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  <Link href={`/tools/warranty?${warranty}`} className={secondaryClass}>
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {tx('Issue 90-Day Warranty Pass')}
                  </Link>
                  <Link href={`/dashboard?${portfolio}`} className={secondaryClass}>
                    <FolderPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {tx('Add to Blu Portfolio')}
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {open && (
        <MatchCelebrationDrawer
          key={open.swipe_id}
          match={open}
          followUp
          onClose={closeDrawer}
          onSaved={(saved) => setMatches((list) => list?.map((m) => (m.swipe_id === saved.swipe_id ? saved : m)) ?? null)}
        />
      )}
    </>
  );
}
