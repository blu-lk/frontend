import { apiFetch } from '@/lib/api';
import type { JobOpportunityItem, ProfessionalSummary } from '@/types/pro';

interface Paged<T> {
  data?: T[];
  meta?: { last_page?: number; total?: number };
}

/** Reads every page of a public list. Null when any page fails, so a half list is never trusted. */
async function readAll<T>(path: string): Promise<T[] | null> {
  const items: T[] = [];
  for (let page = 1; page <= 50; page++) {
    const response = await apiFetch<Paged<T>>(`${path}?per_page=30&page=${page}`, {
      token: null,
      revalidate: 900,
      // The same list for every language, so it is stored once.
      headers: { 'Accept-Language': 'en' },
    }).catch(() => null);
    if (!response) return null;
    items.push(...(response.data || []));
    if (page >= (response.meta?.last_page || 1)) break;
  }
  return items;
}

const slugOf = (name?: string | null) => (name || '').trim().toLowerCase().replace(/\s+/g, '-');

/**
 * Trade and district pages that have someone or something to show, such as
 * "plumbing-mep" and "plumbing-mep/colombo". Search engines are only sent to these:
 * hundreds of empty pages with nearly the same text can count as spam.
 */
export async function filledProfessionalPages(): Promise<Set<string> | null> {
  const workers = await readAll<ProfessionalSummary>('/api/v1/professionals');
  if (!workers) return null;
  const pages = new Set<string>();
  for (const { primary_category: trade, district } of workers) {
    if (!trade?.slug) continue;
    pages.add(trade.slug);
    if (district) pages.add(`${trade.slug}/${slugOf(district)}`);
  }
  return pages;
}

export async function openJobCount(filter: 'trade' | 'district', value: string): Promise<number | null> {
  const response = await apiFetch<Paged<JobOpportunityItem>>(`/api/v1/jobs?${filter}=${encodeURIComponent(value)}`, {
    token: null,
    revalidate: 900,
    headers: { 'Accept-Language': 'en' },
  }).catch(() => null);
  return response ? response.meta?.total ?? response.data?.length ?? 0 : null;
}

/** Empty pages stay open to visitors but out of search. Unknown (a failed check) changes nothing. */
export function indexWhen(hasContent: boolean | null) {
  return hasContent === false ? { robots: { index: false, follow: true } } : {};
}
