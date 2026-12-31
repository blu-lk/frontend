import { formatLkr } from '@/lib/api';
import type { Translate } from '@/lib/translate';
import type { ClientMatchJob, MatchedProfessional, MatchJob, MatchUrgency, ProMatch } from '@/types/match';

export const URGENCY: Record<MatchUrgency, { label: string; pill: string }> = {
  urgent: { label: 'Urgent 24-48h', pill: 'border-rose-200 bg-rose-50 text-rose-700' },
  this_week: { label: 'This Week', pill: 'border-blu-border bg-blu-ice text-blu-electricHover' },
  flexible: { label: 'Flexible', pill: 'border-blu-border bg-blu-warm text-blu-inkSecondary' },
};

export function lkrRange(min: number | null, max: number | null, tx: Translate): string | null {
  if (min === null && max === null) return null;
  if (min !== null && max !== null) {
    return min === max ? formatLkr(min) : `${formatLkr(min)} - ${max.toLocaleString('en-LK')}`;
  }
  return min !== null ? tx('From {0}', [formatLkr(min)]) : tx('Up to {0}', [formatLkr(max)]);
}

export function jobPlace(job: Pick<MatchJob, 'area' | 'district'>, tx: Translate): string {
  return [job.area, tx(job.district)].filter(Boolean).join(', ');
}

export function statusLabel(job: MatchJob, tx: Translate): string {
  if (job.status === 'moderated_hidden') return tx('Hidden by Blu');
  if (job.status === 'completed') return tx('Work completed');
  if (job.status === 'closed') return tx('Closed');
  if (job.status === 'matched_full') return tx('All places filled');
  return job.is_expired ? tx('Expired') : tx('Still open');
}

/** Keeps digits only, so "15,000" and "Rs 15000" both work. Empty means no amount. */
export function parseLkr(raw: string): number | null {
  const digits = raw.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

/** Same layout as the API builds, so the live preview matches the saved quote link. */
export function quoteText(
  message: NonNullable<ProMatch['whatsapp_message']>,
  min: number | null,
  max: number | null,
  note: string
): string {
  const amount = (n: number) => `LKR ${n.toLocaleString('en-US')}`;
  const low = min ?? max;
  const estimate =
    low === null
      ? null
      : min !== null && max !== null && min !== max
        ? `Estimate: ${amount(min)} to ${amount(max)}`
        : `Estimate: ${amount(low)}`;
  const clean = note.replace(/\s+/g, ' ').trim();
  return [message.intro, estimate, clean ? `Availability: ${clean}` : null, message.outro]
    .filter(Boolean)
    .join('\n');
}

export function whatsappLink(e164: string, text: string): string {
  return `https://wa.me/${e164}?text=${encodeURIComponent(text)}`;
}

export interface ClientMatchResponse {
  request: ClientMatchJob;
  matched_professionals: MatchedProfessional[];
}

// Links to jobs posted from this browser, so guests can find them again.
const STORAGE_KEY = 'blu_posted_match_requests';

export interface SavedJobLink {
  uuid: string;
  token: string;
  title: string;
  reference_code: string;
}

export function readSavedJobs(): SavedJobLink[] {
  try {
    const list: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(list)
      ? list.filter((j): j is SavedJobLink => Boolean(j) && typeof j.uuid === 'string' && typeof j.token === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveJobLink(job: SavedJobLink) {
  try {
    const rest = readSavedJobs().filter((j) => j.uuid !== job.uuid);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([job, ...rest].slice(0, 30)));
  } catch {
    // Private browsing can refuse storage. The private link on the next page still works.
  }
}
