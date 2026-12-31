'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { jobPlace, readSavedJobs, statusLabel, type SavedJobLink } from '@/lib/match';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { ClientMatchJob } from '@/types/match';

export function MyPostedJobs({ onPostJob }: { onPostJob: () => void }) {
  const tx = useT();
  const { user, loading } = useAuth();
  const [saved, setSaved] = useState<SavedJobLink[]>([]);
  const [jobs, setJobs] = useState<ClientMatchJob[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setSaved(readSavedJobs());
    setError('');
    if (!user) {
      setJobs([]);
      return;
    }
    apiFetch<{ requests: ClientMatchJob[] }>('/api/v1/match/my-requests').then(
      (res) => setJobs(res.requests),
      (e) => {
        setJobs([]);
        setError(e instanceof Error ? e.message : tx('Unable to load your jobs.'));
      }
    );
  }, [user, tx]);
  useEffect(() => {
    if (!loading) load();
  }, [loading, load]);

  if (!jobs) return <Loader2 className="mx-auto my-16 h-6 w-6 animate-spin text-blu-inkMuted" aria-label={tx('Loading')} />;

  const guestJobs = saved.filter((link) => !jobs.some((job) => job.uuid === link.uuid));
  const rowClass =
    'flex min-h-[76px] items-center gap-4 rounded-panel border border-blu-border bg-white p-5 transition hover:border-blu-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric';

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">
          {error}
          <Button variant="ghost" size="sm" onClick={load}>
            {tx('Try again')}
          </Button>
        </div>
      )}
      {jobs.map((job) => (
        <Link key={job.uuid} href={`/match/request/${job.uuid}`} className={rowClass}>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-bold text-blu-ink">{job.title}</p>
            <p className="mt-0.5 truncate text-sm text-blu-inkSecondary">
              {jobPlace(job, tx)} · {tx('{0}/{1} Pros Matched', [job.matches_count, job.max_matches])}
            </p>
          </div>
          <Badge>{statusLabel(job, tx)}</Badge>
          <ChevronRight className="h-5 w-5 shrink-0 text-blu-inkMuted" aria-hidden="true" />
        </Link>
      ))}
      {guestJobs.map((job) => (
        <Link key={job.uuid} href={`/match/request/${job.uuid}?token=${job.token}`} className={rowClass}>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-bold text-blu-ink">{job.title}</p>
            <p className="mt-0.5 text-sm text-blu-inkSecondary">{tx('{0} · saved on this device', [job.reference_code])}</p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-blu-inkMuted" aria-hidden="true" />
        </Link>
      ))}
      {jobs.length + guestJobs.length === 0 && !error && (
        <div className="rounded-panel border border-blu-border bg-white px-6 py-12 text-center">
          <h2 className="type-title text-blu-ink">{tx('You have not posted a job yet')}</h2>
          <p className="mt-2 text-sm text-blu-inkSecondary">{tx('It takes about 30 seconds and you do not need an account.')}</p>
          <Button className="mt-6" onClick={onPostJob}>
            {tx('Post a Job')}
          </Button>
        </div>
      )}
    </div>
  );
}
