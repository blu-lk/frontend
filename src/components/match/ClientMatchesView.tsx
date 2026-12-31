'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BadgeCheck, Check, Copy, FolderKanban, Loader2, MapPin, MessageCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { apiFetch, ApiError, resolveMediaUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { jobPlace, lkrRange, readSavedJobs, statusLabel, type ClientMatchResponse } from '@/lib/match';
import { Badge } from '@/components/ui/Badge';
import { Button, LinkButton } from '@/components/ui/Button';
import { JobPhoto, UrgencyPill } from '@/components/match/MatchJobCard';
import type { MatchedProfessional } from '@/types/match';

export function ClientMatchesView({ uuid }: { uuid: string }) {
  const tx = useT();
  const { loading: authLoading } = useAuth();
  const urlToken = useSearchParams().get('token') || '';
  const [token, setToken] = useState('');
  const [data, setData] = useState<ClientMatchResponse | null>(null);
  const [error, setError] = useState<{ message: string; denied: boolean } | null>(null);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);
  const [copied, setCopied] = useState(false);

  const request = useCallback(
    (path = '', init: RequestInit = {}) => {
      const key = urlToken || readSavedJobs().find((j) => j.uuid === uuid)?.token || '';
      setToken(key);
      return apiFetch<ClientMatchResponse>(`/api/v1/match/requests/${encodeURIComponent(uuid)}${path}`, {
        ...init,
        headers: key ? { 'X-Match-Manage-Token': key } : {},
      });
    },
    [uuid, urlToken]
  );

  const load = useCallback(async () => {
    setBusy('refresh');
    try {
      setData(await request());
      setError(null);
    } catch (e) {
      setError({
        message: e instanceof Error ? e.message : tx('Unable to load this job.'),
        denied: e instanceof ApiError && [403, 404].includes(e.status),
      });
    } finally {
      setBusy('');
    }
  }, [request, tx]);

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading, load]);

  // Clients come back to this page from WhatsApp, so show new matches when they do.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [load]);

  async function update(key: string, body: { status?: 'closed' | 'completed'; selected_profile_id?: number }) {
    setBusy(key);
    setActionError('');
    try {
      setData(await request('/status', { method: 'PATCH', body: JSON.stringify(body) }));
      setConfirmClose(false);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : tx('That did not save. Try again.'));
    } finally {
      setBusy('');
    }
  }

  if (!data) {
    return error ? (
      <div className="mx-auto max-w-lg rounded-panel border border-blu-border bg-white px-6 py-12 text-center">
        <h1 className="type-title text-blu-ink">{error.denied ? tx('This link does not open a job') : tx('Unable to load this job.')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-blu-inkSecondary">
          {error.denied ? tx('Use the full private link you saved when you posted the job, or sign in with the account that posted it.') : error.message}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {error.denied ? (
            <LinkButton href={`/sign-in?next=${encodeURIComponent(`/match/request/${uuid}`)}`}>{tx('Sign in')}</LinkButton>
          ) : (
            <Button onClick={load}>{tx('Try again')}</Button>
          )}
          <LinkButton href="/match?mode=posted" variant="outline">
            {tx('My Posted Jobs')}
          </LinkButton>
        </div>
      </div>
    ) : (
      <Loader2 className="mx-auto my-24 h-6 w-6 animate-spin text-blu-inkMuted" aria-label={tx('Loading')} />
    );
  }

  const { request: job, matched_professionals: pros } = data;
  const live = job.status === 'open' || job.status === 'matched_full';
  const canChange = job.status !== 'completed' && job.status !== 'moderated_hidden';
  const budget = lkrRange(job.budget_min, job.budget_max, tx);
  const privateLink = () => `${window.location.origin}/match/request/${job.uuid}?token=${token}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(privateLink());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setActionError(tx('Copying is blocked in this browser. Copy the address from the address bar instead.'));
    }
  }

  function proCard(pro: MatchedProfessional) {
    const quote = lkrRange(pro.quote_min_lkr, pro.quote_max_lkr, tx);
    const avatar = resolveMediaUrl(pro.avatar_url);
    return (
      <li key={pro.profile_id} className={`flex flex-col rounded-panel border bg-white p-5 ${pro.is_selected ? 'border-blu-electric ring-1 ring-blu-electric' : 'border-blu-border'}`}>
        <div className="flex items-start gap-3.5">
          {avatar ? (
            <img src={avatar} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover" />
          ) : (
            <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blu-charcoal font-display text-lg font-bold text-white">
              {pro.name.trim().charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="type-title break-words text-blu-ink">{pro.name}</h3>
            <p className="mt-0.5 break-words text-sm text-blu-inkSecondary">
              {[pro.headline, pro.district && tx(pro.district), pro.years_experience > 0 && tx('{0} years', [pro.years_experience])].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {pro.is_selected && <Badge variant="charcoal">{tx('Your choice')}</Badge>}
          {pro.is_identity_verified && (
            <Badge variant="identity">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Gov ID verified')}
            </Badge>
          )}
          {pro.verified_qualifications_count > 0 && (
            <Badge variant="qualification">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Verified qualifications: {0}', [pro.verified_qualifications_count])}
            </Badge>
          )}
          {pro.published_projects_count > 0 && (
            <Badge>
              <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Portfolio projects: {0}', [pro.published_projects_count])}
            </Badge>
          )}
          {!pro.is_identity_verified && pro.verified_qualifications_count === 0 && <Badge variant="selfDeclared">{tx('Not verified by Blu yet')}</Badge>}
        </div>

        {(quote || pro.availability_note) && (
          <div className="mt-4 rounded-xl bg-blu-warm p-3.5 text-sm text-blu-ink">
            {quote && <p className="text-base font-bold tabular-nums">{quote}</p>}
            {pro.availability_note && <p className="break-words text-blu-inkSecondary">{pro.availability_note}</p>}
          </div>
        )}

        <div className="mt-auto space-y-2.5 pt-5">
          {pro.whatsapp_url ? (
            <a
              href={pro.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 text-[15px] font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {tx('WhatsApp Pro')}
            </a>
          ) : (
            <p className="text-sm text-blu-inkSecondary">{tx('This pro has no phone number on Blu. They will contact you.')}</p>
          )}
          {pro.profile_is_public && (
            <LinkButton href={`/in/${pro.slug}`} variant="outline" size="sm" className="w-full">
              {tx('View Full Blu Profile')}
            </LinkButton>
          )}
          {canChange && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              loading={busy === `pro-${pro.profile_id}`}
              disabled={Boolean(busy)}
              onClick={() => update(`pro-${pro.profile_id}`, pro.is_selected ? { status: 'completed' } : { selected_profile_id: pro.profile_id })}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {pro.is_selected ? tx('Mark Work Completed') : tx('Mark as Selected')}
            </Button>
          )}
        </div>
      </li>
    );
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-panel border border-blu-border bg-white lg:grid lg:grid-cols-[320px_1fr]">
        <JobPhoto job={job} className="h-44 w-full lg:h-full" />
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="charcoal">
              {statusLabel(job, tx)} · {tx('{0}/{1} Pros Matched', [job.matches_count, job.max_matches])}
            </Badge>
            <UrgencyPill urgency={job.urgency} />
            <span className="font-mono text-xs text-blu-inkMuted">{job.reference_code}</span>
          </div>
          <h1 className="mt-3 break-words font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">{job.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-blu-inkSecondary">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {jobPlace(job, tx)}
            </span>
            {budget && <span className="font-semibold tabular-nums">{budget}</span>}
          </p>
          {job.description && <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-blu-inkSecondary">{job.description}</p>}

          {token && (
            <div className="mt-5 rounded-xl bg-blu-warm p-4">
              <p className="text-sm font-semibold text-blu-ink">{tx('Save your private link')}</p>
              <p className="mt-0.5 text-sm text-blu-inkSecondary">{tx('It is the way back to this page. Anyone who has it can manage this job.')}</p>
              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <Button variant="outline" size="sm" onClick={copyLink}>
                  {copied ? <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  {copied ? tx('Link copied') : tx('Copy Private Tracking Link')}
                </Button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Blu Match ${job.reference_code}: ${job.title}\n${privateLink()}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-blu-borderStrong bg-white px-4 text-sm font-semibold text-blu-ink transition hover:border-blu-charcoal"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  {tx('Save to WhatsApp')}
                </a>
              </div>
            </div>
          )}

          {live && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {confirmClose ? (
                <>
                  <p className="w-full text-sm text-blu-inkSecondary">{tx('No more pros will be able to match, and you cannot reopen it.')}</p>
                  <Button variant="danger" size="sm" loading={busy === 'close'} disabled={Boolean(busy)} onClick={() => update('close', { status: 'closed' })}>
                    {tx('Yes, close it')}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmClose(false)}>
                    {tx('Keep it open')}
                  </Button>
                </>
              ) : (
                <Button variant="ghost" size="sm" className="!px-0 hover:!bg-transparent" onClick={() => setConfirmClose(true)}>
                  {tx('Close Request')}
                </Button>
              )}
            </div>
          )}
          {(actionError || error) && (
            <p role="alert" className="mt-3 text-sm font-semibold text-blu-danger">
              {actionError || error?.message}
            </p>
          )}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-blu-ink">{tx('Matched Blu Professionals')}</h2>
          <Button variant="ghost" size="sm" onClick={load} disabled={Boolean(busy)}>
            <RefreshCw className={`h-4 w-4 ${busy === 'refresh' ? 'animate-spin' : ''}`} aria-hidden="true" />
            {tx('Refresh')}
          </Button>
        </div>
        {pros.length > 0 ? (
          <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{pros.map(proCard)}</ul>
        ) : (
          <div className="mt-4 rounded-panel border border-blu-border bg-white px-6 py-10 text-center">
            <p className="font-semibold text-blu-ink">{live && !job.is_expired ? tx('No pros have matched yet') : tx('No pros matched this job')}</p>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-blu-inkSecondary">
              {live && !job.is_expired
                ? tx('Pros who match can message you on WhatsApp right away. Come back to this page to compare them.')
                : tx('You can post the job again at any time.')}
            </p>
            {!(live && !job.is_expired) && (
              <Link href="/match?mode=post" className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-blu-electric">
                {tx('Post a Job')}
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
