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
    <div data-mode={mode ?? undefined} className="space-y-5 sm:space-y-6">
      {/* 2x2 grid on mobile (zero clipping/horizontal overflow), single 4-col pill bar on sm+ */}
      <div
        ref={tabsRef}
        role="tablist"
        aria-label={tx('Blu Match sections')}
        onKeyDown={onTabKey}
        className="relative z-10 mx-auto grid max-w-2xl grid-cols-2 gap-1.5 rounded-2xl border border-blu-border bg-white p-1.5 shadow-sm sm:grid-cols-4 sm:gap-1 sm:rounded-full sm:p-1"
      >
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              id={`match-tab-${m.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="match-panel"
              tabIndex={active || (!mode && m.id === 'swipe') ? 0 : -1}
              onClick={() => open(m.id)}
              className={`min-h-[44px] w-full rounded-xl px-2.5 py-2 text-center text-[13px] font-semibold leading-tight transition-[background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric sm:rounded-full sm:px-3 sm:text-sm ${
                active
                  ? 'bg-blu-charcoal text-white shadow-sm'
                  : 'text-blu-inkSecondary hover:bg-blu-warm hover:text-blu-ink'
              }`}
            >
              {tx(m.label)}
            </button>
          );
        })}
      </div>

      <div
        id="match-panel"
        key={mode ?? 'loading'}
        role="tabpanel"
        aria-labelledby={mode ? `match-tab-${mode}` : undefined}
        className="blu-panel-swap relative z-0 isolate"
      >
        {!mode && (
          <div className="mx-auto flex min-h-[320px] max-w-[460px] items-center justify-center rounded-panel border border-blu-border bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-blu-inkMuted" aria-label={tx('Loading')} />
          </div>
        )}
        {mode === 'swipe' && <SwipeJobDeck taxonomies={taxonomies} onPostJob={() => open('post')} />}
        {mode === 'post' && <PostMatchJobForm taxonomies={taxonomies} />}
        {mode === 'matches' &&
          (user ? (
            <MyMatches onFindJobs={() => open('swipe')} />
          ) : loading ? null : (
            <div className="mx-auto max-w-2xl rounded-panel border border-blu-border bg-white px-6 py-12 text-center shadow-sm">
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
