'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, RotateCcw, Share2, SlidersHorizontal, X } from 'lucide-react';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { BluSelect } from '@/components/ui/BluSelect';
import { Button, LinkButton } from '@/components/ui/Button';
import { MatchCelebrationDrawer } from '@/components/match/MatchCelebrationDrawer';
import { MatchJobCard } from '@/components/match/MatchJobCard';
import { MatchSampleJobPreviewCard } from '@/components/showcase/SectionDemoPreviews';
import type { TaxonomiesBootstrap } from '@/types/pro';
import type { MatchJob, ProMatch } from '@/types/match';

type Decision = 'pass' | 'match';
type DeckState = 'loading' | 'ready' | 'needs_profile' | 'error';

const SWIPE_DISTANCE = 100;
const FLICK_SPEED = 0.55; // px per ms
const EXIT_MS = 240;
const NO_FILTERS = { trade_category_id: '', district: '', urgency: '' };

export function SwipeJobDeck({ taxonomies, onPostJob }: { taxonomies: TaxonomiesBootstrap; onPostJob: () => void }) {
  const tx = useT();
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<DeckState>('loading');
  const [jobs, setJobs] = useState<MatchJob[]>([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [notice, setNotice] = useState('');
  const [match, setMatch] = useState<ProMatch | null>(null);
  const [leaving, setLeaving] = useState<Decision | null>(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [shared, setShared] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const gesture = useRef<{ id: number; x: number; y: number; at: number; horizontal: boolean } | null>(null);
  const busy = useRef(false);
  const latestLoad = useRef(0);
  const pendingPasses = useRef(new Set<Promise<void>>());
  const signedIn = Boolean(user);

  const load = useCallback(async () => {
    const ticket = ++latestLoad.current;
    setState('loading');
    try {
      // A pass still on its way would otherwise bring the same card back.
      await Promise.all(pendingPasses.current);
      if (!signedIn) {
        const feed = await apiFetch<{ requests: MatchJob[] }>('/api/v1/match/public-feed');
        if (ticket !== latestLoad.current) return;
        setJobs(feed.requests);
      } else {
        const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
        const deck = await apiFetch<{ requires_profile: boolean; requests: MatchJob[] }>(`/api/v1/match/deck?${query}`);
        if (ticket !== latestLoad.current) return;
        if (deck.requires_profile) {
          const feed = await apiFetch<{ requests: MatchJob[] }>('/api/v1/match/public-feed');
          if (ticket !== latestLoad.current) return;
          setJobs(feed.requests);
          setState('needs_profile');
          return;
        }
        setJobs(deck.requests);
      }
      setState('ready');
    } catch (e) {
      if (ticket !== latestLoad.current) return;
      setNotice(e instanceof Error ? e.message : tx('Unable to load jobs.'));
      setState('error');
    }
  }, [signedIn, filters, tx]);

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading, load]);

  const canSwipe = signedIn && state === 'ready' && jobs.length > 0;
  const top = jobs[0];

  const decide = useCallback(
    async (decision: Decision) => {
      if (!canSwipe || busy.current || !top) return;
      busy.current = true;
      setNotice('');
      setLeaving(decision);
      setDragging(false);

      const send = () =>
        apiFetch<{ match: ProMatch | null }>(`/api/v1/match/requests/${top.uuid}/swipe`, {
          method: 'POST',
          body: JSON.stringify({ decision }),
        });
      const exit = new Promise((resolve) => setTimeout(resolve, EXIT_MS));
      const removeTop = () => {
        setJobs((list) => list.filter((job) => job.uuid !== top.uuid));
        setLeaving(null);
        setDragX(0);
        // Fetch the next page, or show that there is nothing left.
        if (jobs.length === 1) load();
      };

      if (decision === 'pass') {
        // The next card should not wait for the network. A job that is gone needs no pass anyway.
        const saving: Promise<void> = send().then(
          () => undefined,
          (e) => {
            if (!(e instanceof ApiError)) setNotice(tx('You seem to be offline. That job may show up again.'));
          }
        );
        pendingPasses.current.add(saving);
        saving.finally(() => pendingPasses.current.delete(saving));
        await exit;
        removeTop();
      } else {
        try {
          const [result] = await Promise.all([send(), exit]);
          removeTop();
          setMatch(result.match);
        } catch (e) {
          setNotice(e instanceof Error ? e.message : tx('Unable to match with this job.'));
          if (e instanceof ApiError && [404, 409].includes(e.status)) {
            await exit;
            removeTop();
          } else {
            setLeaving(null);
            setDragX(0);
          }
        }
      }
      busy.current = false;
    },
    [canSwipe, top, jobs.length, load, tx]
  );

  useEffect(() => {
    if (!canSwipe || match) return;
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [role="listbox"], [role="dialog"]')) return;
      if (e.key === 'ArrowLeft') decide('pass');
      if (e.key === 'ArrowRight') decide('match');
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canSwipe, match, decide]);

  function onPointerDown(e: React.PointerEvent) {
    if (!canSwipe || busy.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, horizontal: false };
  }
  function onPointerMove(e: React.PointerEvent) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (!g.horizontal) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      g.horizontal = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    setDragX(dx);
  }
  function endDrag(e: React.PointerEvent, cancelled = false) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    setDragging(false);
    if (!g.horizontal) return;
    const dx = e.clientX - g.x;
    const flick = Math.abs(dx) > 40 && Math.abs(dx) / Math.max(1, e.timeStamp - g.at) > FLICK_SPEED;
    if (!cancelled && (Math.abs(dx) > SWIPE_DISTANCE || flick)) decide(dx > 0 ? 'match' : 'pass');
    else setDragX(0);
  }

  async function shareMatch() {
    const url = `${window.location.origin}/match`;
    try {
      if (navigator.share) await navigator.share({ title: 'Blu Match', url });
      else {
        await navigator.clipboard.writeText(url);
        setShared(true);
      }
    } catch {
      // The visitor closed the share sheet.
    }
  }

  const filterCount = Object.values(filters).filter(Boolean).length;
  const hasFilters = filterCount > 0;
  const closeMatch = useCallback(() => setMatch(null), []);
  const offset = leaving ? (leaving === 'match' ? 1 : -1) * 640 : dragX;
  const preview = !signedIn || state === 'needs_profile';

  return (
    <section aria-label={tx('Open jobs')} className="mx-auto w-full max-w-[460px]">
      {signedIn && state !== 'needs_profile' && (
        <div className="mb-4">
        <button
          type="button"
          aria-expanded={showFilters}
          aria-controls="match-filters"
          onClick={() => setShowFilters((v) => !v)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-blu-borderStrong bg-white text-sm font-semibold text-blu-ink sm:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {hasFilters ? tx('Filters ({0})', [filterCount]) : tx('Filters')}
        </button>
        <div id="match-filters" className={`${showFilters ? 'mt-2 grid' : 'hidden'} grid-cols-2 gap-2 sm:mt-0 sm:grid sm:grid-cols-3`}>
          <BluSelect
            ariaLabel={tx('Filter by trade')}
            value={filters.trade_category_id}
            onChange={(v) => setFilters((f) => ({ ...f, trade_category_id: v }))}
            options={[{ value: '', label: tx('All Trades') }, ...taxonomies.categories.map((c) => ({ value: String(c.id), label: c.name }))]}
            className="col-span-2 sm:col-span-1"
          />
          <BluSelect
            ariaLabel={tx('Filter by district')}
            value={filters.district}
            onChange={(v) => setFilters((f) => ({ ...f, district: v }))}
            options={[{ value: '', label: tx('All Districts') }, ...taxonomies.districts.map((d) => ({ value: d, label: tx(d) }))]}
          />
          <BluSelect
            ariaLabel={tx('Filter by urgency')}
            value={filters.urgency}
            onChange={(v) => setFilters((f) => ({ ...f, urgency: v }))}
            options={[
              { value: '', label: tx('Any time') },
              { value: 'urgent', label: tx('Urgent') },
              { value: 'this_week', label: tx('This Week') },
              { value: 'flexible', label: tx('Flexible') },
            ]}
          />
        </div>
        </div>
      )}

      {notice && (
        <p role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          {notice}
        </p>
      )}

      {state === 'loading' || authLoading ? (
        <div className="flex h-[360px] items-center justify-center rounded-panel border border-blu-border bg-white text-blu-inkMuted shadow-sm sm:h-[460px]">
          <Loader2 className="h-6 w-6 animate-spin" aria-label={tx('Loading jobs')} />
        </div>
      ) : state === 'error' ? (
        <div className="rounded-panel border border-blu-border bg-white p-8 text-center shadow-sm">
          <Button variant="outline" onClick={load}>
            {tx('Try again')}
          </Button>
        </div>
      ) : (
        <>
          {jobs.length > 0 && (
            <div className="relative h-[clamp(340px,calc(100svh-420px),480px)] sm:h-[clamp(400px,calc(100svh-506px),480px)]">
              {jobs
                .slice(0, 2)
                .reverse()
                .map((job) => {
                  const isTop = job.uuid === top.uuid;
                  return (
                    <div
                      key={job.uuid}
                      aria-hidden={!isTop}
                      onPointerDown={isTop ? onPointerDown : undefined}
                      onPointerMove={isTop ? onPointerMove : undefined}
                      onPointerUp={isTop ? endDrag : undefined}
                      onPointerCancel={isTop ? (e) => endDrag(e, true) : undefined}
                      className={`absolute inset-0 ${isTop && canSwipe ? 'cursor-grab active:cursor-grabbing' : ''} ${dragging && isTop ? 'select-none' : ''}`}
                      style={{
                        touchAction: 'pan-y',
                        transform: isTop
                          ? `translate3d(${offset}px, 0, 0) rotate(${Math.max(-14, Math.min(14, offset / 18))}deg)`
                          : 'translate3d(0, 10px, 0) scale(0.965)',
                        opacity: isTop && leaving ? 0 : 1,
                        transition: dragging && isTop ? 'none' : `transform ${EXIT_MS}ms var(--ease-out), opacity 200ms var(--ease-out)`,
                      }}
                    >
                      <MatchJobCard job={job} />
                      {isTop && canSwipe && (
                        <>
                          <span
                            aria-hidden="true"
                            style={{ opacity: Math.min(1, Math.max(0, offset / SWIPE_DISTANCE)) }}
                            className="absolute left-5 top-5 rounded-lg border-2 border-emerald-500 bg-white/95 px-3 py-1.5 text-lg font-extrabold uppercase text-emerald-700"
                          >
                            {tx('Match')}
                          </span>
                          <span
                            aria-hidden="true"
                            style={{ opacity: Math.min(1, Math.max(0, -offset / SWIPE_DISTANCE)) }}
                            className="absolute right-5 top-5 rounded-lg border-2 border-rose-500 bg-white/95 px-3 py-1.5 text-lg font-extrabold uppercase text-rose-700"
                          >
                            {tx('Pass')}
                          </span>
                        </>
                      )}
                    </div>
                  );
                })}
            </div>
          )}

          {preview ? (
            <>
              {jobs.length === 0 && <MatchSampleJobPreviewCard />}
              <div className={`${jobs.length > 0 ? 'mt-6' : ''} rounded-panel border border-blu-border bg-white p-6 text-center shadow-sm`}>
                <h2 className="type-title text-blu-ink">{tx('Want this kind of work?')}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-blu-inkSecondary">
                  {tx('Swipe right to get the client’s WhatsApp number and send your quote. Blu takes no commission.')}
                </p>
                <LinkButton
                  href={signedIn ? '/onboarding' : `/sign-in?next=${encodeURIComponent('/match?mode=swipe')}`}
                  className="mt-5 w-full !whitespace-normal text-center leading-snug"
                >
                  {signedIn ? tx('Create Your Free Blu Profile to Match & Quote') : tx('Sign in or Create Your Free Blu Profile to Match & Quote')}
                </LinkButton>
              </div>
            </>
          ) : jobs.length > 0 ? (
            <>
              <div className="sticky bottom-[calc(66px+env(safe-area-inset-bottom))] z-10 mt-3 grid grid-cols-2 gap-3 lg:bottom-5">
                <Button variant="outline" size="lg" onClick={() => decide('pass')}>
                  <X className="h-5 w-5 text-rose-600" aria-hidden="true" />
                  {tx('Pass')}
                </Button>
                <Button size="lg" onClick={() => decide('match')}>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  {tx('Match')}
                </Button>
              </div>
              <p className="mt-3 text-center text-xs leading-relaxed text-blu-inkMuted">
                {tx('A match shares your Blu Profile and phone number with the client.')}
                <span className="hidden lg:inline"> {tx('You can also use the ← and → keys.')}</span>
              </p>
            </>
          ) : (
            <div className="mt-4 rounded-panel border border-blu-border bg-white px-6 py-12 text-center">
              <h2 className="type-title text-blu-ink">{hasFilters ? tx('No jobs match these filters') : tx('You have seen every open job')}</h2>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-blu-inkSecondary">
                {tx('New jobs show up here as soon as clients post them.')}
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <Button variant="outline" onClick={() => (hasFilters ? setFilters(NO_FILTERS) : load())}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {hasFilters ? tx('Clear filters') : tx('Check again')}
                </Button>
                <Button variant="ghost" onClick={shareMatch}>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  {shared ? tx('Link copied') : tx('Share Blu Match')}
                </Button>
              </div>
            </div>
          )}
          {preview && jobs.length === 0 && (
            <Button variant="ghost" className="mt-3 w-full" onClick={onPostJob}>
              {tx('Need work done? Post a job')}
            </Button>
          )}
        </>
      )}

      {match && <MatchCelebrationDrawer key={match.swipe_id} match={match} onClose={closeMatch} />}
    </section>
  );
}
