'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { LinkButton } from '@/components/ui/Button';
import { MyMatches } from '@/components/match/MyMatches';
import { MyPostedJobs } from '@/components/match/MyPostedJobs';
import { PostMatchJobForm } from '@/components/match/PostMatchJobForm';
import { SwipeJobDeck } from '@/components/match/SwipeJobDeck';
import type { TaxonomiesBootstrap } from '@/types/pro';

const MODES = [
  { id: 'swipe', label: 'Swipe Open Jobs' },
  { id: 'post', label: 'Post a Job (30s)' },
  { id: 'matches', label: 'My Matches' },
  { id: 'posted', label: 'My Posted Jobs' },
] as const;
type Mode = (typeof MODES)[number]['id'];

export function MatchWorkspace({ taxonomies: initial }: { taxonomies: TaxonomiesBootstrap }) {
  const tx = useT();
  const { user, loading } = useAuth();
  const requested = useSearchParams().get('mode');
  const [isPro, setIsPro] = useState<boolean | null>(null);
  const [taxonomies, setTaxonomies] = useState(initial);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setIsPro(false);
      return;
    }
    apiFetch<{ has_profile: boolean }>('/api/v1/me/profile').then(
      (res) => setIsPro(res.has_profile),
      () => setIsPro(false)
    );
  }, [user, loading]);

  // The page still opens when the API was busy during rendering, so ask once more from here.
  useEffect(() => {
    if (initial.categories.length > 0) return;
    apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap').then(setTaxonomies, () => {});
  }, [initial]);

  const chosen = MODES.find((m) => m.id === requested)?.id;
  const mode: Mode | null = chosen ?? (isPro === null ? null : isPro ? 'swipe' : 'post');

  useEffect(() => {
    // Scrolls the tab row only. scrollIntoView could move the whole page.
    const row = tabsRef.current;
    const tab = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.clientWidth) / 2 });
  }, [mode]);

  function open(next: Mode) {
    window.history.replaceState(null, '', `/match?mode=${next}`);
  }

  function onTabKey(e: React.KeyboardEvent) {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step || !mode) return;
    e.preventDefault();
    // These keys also swipe cards, so keep them from reaching the deck.
    e.nativeEvent.stopImmediatePropagation();
    e.stopPropagation();
    const next = MODES[(MODES.findIndex((m) => m.id === mode) + step + MODES.length) % MODES.length].id;
    open(next);
    tabsRef.current?.querySelector<HTMLElement>(`#match-tab-${next}`)?.focus();
  }

  return (
    <div data-mode={mode ?? undefined}>
      <div
        ref={tabsRef}
        role="tablist"
        aria-label={tx('Blu Match sections')}
        onKeyDown={onTabKey}
        className="blu-no-scrollbar relative mx-auto flex max-w-2xl gap-1 overflow-x-auto rounded-full border border-blu-border bg-white p-1"
      >
        {MODES.map((m) => (
          <button
            key={m.id}
            id={`match-tab-${m.id}`}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            aria-controls="match-panel"
            tabIndex={mode === m.id || (!mode && m.id === 'swipe') ? 0 : -1}
            onClick={() => open(m.id)}
            className={`min-h-[44px] flex-1 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
              mode === m.id ? 'bg-blu-ink text-white' : 'text-blu-inkSecondary hover:text-blu-ink'
            }`}
          >
            {tx(m.label)}
          </button>
        ))}
      </div>

      <div id="match-panel" role="tabpanel" aria-labelledby={mode ? `match-tab-${mode}` : undefined} className="mt-4 sm:mt-6">
        {!mode && <Loader2 className="mx-auto my-24 h-6 w-6 animate-spin text-blu-inkMuted" aria-label={tx('Loading')} />}
        {mode === 'swipe' && <SwipeJobDeck taxonomies={taxonomies} onPostJob={() => open('post')} />}
        {mode === 'post' && <PostMatchJobForm taxonomies={taxonomies} />}
        {mode === 'matches' &&
          (user ? (
            <MyMatches onFindJobs={() => open('swipe')} />
          ) : loading ? null : (
            <div className="mx-auto max-w-2xl rounded-panel border border-blu-border bg-white px-6 py-12 text-center">
              <h2 className="type-title text-blu-ink">{tx('Sign in to see your matches')}</h2>
              <LinkButton href={`/sign-in?next=${encodeURIComponent('/match?mode=matches')}`} className="mt-6">
                {tx('Sign in')}
              </LinkButton>
            </div>
          ))}
        {mode === 'posted' && <MyPostedJobs onPostJob={() => open('post')} />}
      </div>
    </div>
  );
}
