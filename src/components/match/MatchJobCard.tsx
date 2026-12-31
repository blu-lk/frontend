'use client';

import { Car, Droplets, Hammer, MapPin, Snowflake, Sun, Wrench, Zap, type LucideIcon } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { jobPlace, lkrRange, URGENCY } from '@/lib/match';
import { Badge } from '@/components/ui/Badge';
import type { MatchJob, MatchUrgency } from '@/types/match';

const TRADE_LOOKS: { test: RegExp; icon: LucideIcon; color: string }[] = [
  { test: /electric|wiring/, icon: Zap, color: '#F5B83D' },
  { test: /hvac|refrig|air/, icon: Snowflake, color: '#7CC4FF' },
  { test: /solar|renew/, icon: Sun, color: '#FFB057' },
  { test: /plumb|mep|water/, icon: Droplets, color: '#5EC8E5' },
  { test: /auto|vehicle|machin/, icon: Car, color: '#F08A7B' },
  { test: /carpent|mason|construct|paint|build|weld/, icon: Hammer, color: '#D9B48A' },
];

export function UrgencyPill({ urgency }: { urgency: MatchUrgency }) {
  const tx = useT();
  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11.5px] font-semibold leading-none ${URGENCY[urgency].pill}`}>
      {tx(URGENCY[urgency].label)}
    </span>
  );
}

/** Job photo, or a quiet drawing in the trade's color when the client did not add one. */
export function JobPhoto({ job, className = '' }: { job: MatchJob; className?: string }) {
  const tx = useT();
  if (job.photo_url) {
    return (
      <img
        src={resolveMediaUrl(job.photo_url) || ''}
        alt={tx('Photo of the job: {0}', [job.title])}
        draggable={false}
        className={`object-cover ${className}`}
      />
    );
  }
  const look = TRADE_LOOKS.find((t) => t.test.test(job.trade_category?.slug || ''));
  const Icon = look?.icon || Wrench;
  const color = look?.color || '#93B5FF';
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-blu-charcoal ${className}`} style={{ color }} aria-hidden="true">
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full opacity-35" fill="none" stroke="currentColor">
        <path d="M0 60h110l24 24h52M400 60H290l-24 24h-52M0 180h110l24-24h52M400 180H290l-24-24h-52M200 0v62M200 240v-62" strokeWidth="1.5" />
        <circle cx="200" cy="120" r="58" strokeWidth="1.5" />
        <circle cx="200" cy="120" r="78" strokeDasharray="3 7" />
        {[[110, 60], [290, 60], [110, 180], [290, 180]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#181C23" strokeWidth="1.5" />
        ))}
      </svg>
      <Icon className="relative h-12 w-12" strokeWidth={1.6} />
    </div>
  );
}

export function MatchJobCard({ job }: { job: MatchJob }) {
  const tx = useT();
  const budget = lkrRange(job.budget_min, job.budget_max, tx);
  return (
    <article className="flex h-full select-none flex-col overflow-hidden rounded-panel border border-blu-border bg-blu-surface shadow-blu-elevated">
      <JobPhoto job={job} className="min-h-0 w-full flex-1" />
      <div className="shrink-0 space-y-2.5 p-5">
        <div className="flex flex-wrap items-center gap-2">
          {job.trade_category && <Badge variant="charcoal">{job.trade_category.name}</Badge>}
          <UrgencyPill urgency={job.urgency} />
        </div>
        <h3 className="line-clamp-2 break-words font-display text-[21px] font-extrabold leading-snug tracking-[-0.025em] text-blu-ink">
          {job.title}
        </h3>
        <p className="flex items-center gap-1.5 text-sm text-blu-inkSecondary">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{jobPlace(job, tx)}</span>
        </p>
        {job.description && (
          <p className="line-clamp-2 break-words text-sm leading-relaxed text-blu-inkSecondary">{job.description}</p>
        )}
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-t border-blu-border pt-3">
          <p className="text-[17px] font-bold tabular-nums text-blu-ink">{budget || tx('Budget open to quotes')}</p>
          <p className="text-xs font-semibold tabular-nums text-blu-inkMuted">
            {tx('{0} of {1} pro slots left', [job.slots_left, job.max_matches])}
          </p>
        </div>
      </div>
    </article>
  );
}
