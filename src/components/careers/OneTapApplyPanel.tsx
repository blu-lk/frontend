'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, CheckCircle2, Lock, Send, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { JobOpportunityItem, ProfessionalProfileDetail } from '@/types/pro';

export function OneTapApplyPanel({
  opportunity,
}: {
  opportunity: JobOpportunityItem;
}) {
  const tx = useT();
  const { authenticated, user } = useAuth();
  const [profile, setProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saved, setSaved] = useState(Boolean(opportunity.is_saved));
  const [applied, setApplied] = useState(Boolean(opportunity.has_applied));
  const [applicationStatus, setApplicationStatus] = useState<string>('');

  const [sharePhone, setSharePhone] = useState(false);
  const [shareWhatsapp, setShareWhatsapp] = useState(false);
  const [shareEmail, setShareEmail] = useState(false);
  const [sharePortfolio, setSharePortfolio] = useState(true);
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authenticated) return;
    apiFetch<{ has_profile: boolean; profile: ProfessionalProfileDetail | null }>('/api/v1/me/profile')
      .then((res) => {
        if (res.profile) {
          setProfile(res.profile);
          if (res.profile.contact_preferences) {
            setSharePhone(Boolean(res.profile.contact_preferences.show_phone));
            setShareWhatsapp(Boolean(res.profile.contact_preferences.show_whatsapp));
            setShareEmail(Boolean(res.profile.contact_preferences.show_email));
          }
        }
      })
      .catch(() => {});

    apiFetch<{
      opportunity?: JobOpportunityItem;
      my_application?: { id: number; status: string } | null;
    }>(`/api/v1/jobs/${opportunity.slug}`)
      .then((res) => {
        if (res.opportunity) setSaved(Boolean(res.opportunity.is_saved));
        // A withdrawn application can be sent again.
        if (res.my_application && res.my_application.status !== 'withdrawn') {
          setApplied(true);
          setApplicationStatus(res.my_application.status);
        }
      })
      .catch(() => {});
  }, [authenticated, opportunity.slug]);

  async function toggleSave() {
    if (!authenticated) return;
    const next = !saved;
    setSaved(next);
    try {
      await apiFetch(`/api/v1/jobs/${opportunity.slug}/save`, { method: next ? 'POST' : 'DELETE' });
    } catch {
      setSaved(!next);
    }
  }

  async function handleSubmitApplication(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch<{ application?: { status: string } }>(
        `/api/v1/jobs/${opportunity.slug}/apply`,
        {
          method: 'POST',
          body: JSON.stringify({
            cover_note: coverNote.trim() || null,
            share_phone: sharePhone,
            share_whatsapp: shareWhatsapp,
            share_email: shareEmail,
            share_portfolio: sharePortfolio,
          }),
        }
      );
      setApplied(true);
      setApplicationStatus(res.application?.status || 'submitted');
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Unable to submit application.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (!opportunity.accepting_applications) {
    return (
      <div className="rounded-3xl border border-blu-border bg-white p-7">
        <p className="font-display text-lg font-extrabold text-blu-ink">{tx('Applications Closed')}</p>
        <p className="mt-2 text-sm leading-relaxed text-blu-inkSecondary">
          {tx('This vacancy is closed or expired and is no longer accepting applications.')}
        </p>
        <Link
          href="/jobs"
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-blu-charcoal2 px-6 py-3 text-sm font-semibold text-white hover:bg-blu-electric"
        >
          {tx('Browse Open Roles')}
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-5 rounded-3xl border border-blu-border bg-white p-7">
        <h2 className="font-display text-xl font-extrabold text-blu-ink">
          {tx('Apply with your Blu Profile')}
        </h2>
        <p className="text-[15px] leading-relaxed text-blu-inkSecondary">
          {tx('Submit your verified skills, experience, NVQ qualifications, and selected portfolio projects in one tap. Private NIC scans and selfies are never shared.')}
        </p>

        {applied ? (
          <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              {tx('Application Submitted ({0})', [tx(applicationStatus.replace('_', ' '))])}
            </div>
            <p className="text-emerald-800">
              {tx('Track employer updates or withdraw your application anytime in your dashboard.')}
            </p>
            <Link
              href="/dashboard?tab=careers"
              className="inline-flex font-bold text-blu-electric hover:underline"
            >
              {tx('Open My Applications →')}
            </Link>
          </div>
        ) : authenticated ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-blu-electric px-6 py-3.5 text-base font-semibold text-white transition hover:bg-blu-electricHover"
            >
              <Send className="h-4 w-4" />
              {tx('One-Tap Apply with Blu Profile')}
            </button>
            <button
              type="button"
              onClick={toggleSave}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-blu-borderStrong bg-white px-6 py-3 text-sm font-semibold text-blu-ink hover:border-blu-charcoal2"
            >
              {saved ? <BookmarkCheck className="h-4 w-4 text-blu-electric" /> : <Bookmark className="h-4 w-4" />}
              {saved ? tx('Saved to My Opportunities') : tx('Save Opportunity')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <Link
              href={`/sign-in?next=${encodeURIComponent(`/jobs/${opportunity.slug}`)}`}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-blu-electric px-6 py-3.5 text-base font-semibold text-white hover:bg-blu-electricHover"
            >
              {tx('Sign In to Apply')}
            </Link>
            <Link
              href={`/sign-up?next=${encodeURIComponent(`/jobs/${opportunity.slug}`)}`}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-blu-borderStrong bg-white px-6 py-3 text-sm font-semibold text-blu-ink hover:border-blu-charcoal2"
            >
              {tx('Create Free Blu Profile')}
            </Link>
          </div>
        )}

        <div className="flex items-start gap-2.5 border-t border-blu-border pt-4 text-xs leading-relaxed text-blu-inkSecondary">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" />
          <span>
            {tx('Blu captures a snapshot of your permitted profile fields when you apply. Future profile edits will not alter submitted records.')}
          </span>
        </div>
      </div>

      {/* One-Tap Application Preview & Privacy Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blu-electric">
                {tx('One-Tap Professional Application')}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-blu-ink">
                {opportunity.title}
              </h3>
              <p className="text-xs text-blu-inkSecondary">
                {tx('{0} · {1}, Sri Lanka', [opportunity.company?.name, opportunity.district])}
              </p>
            </div>

            {/* Live Snapshot Preview */}
            <div className="rounded-2xl border border-blu-border bg-blu-warm p-4 text-xs space-y-1.5">
              <p className="font-bold text-blu-ink">
                {tx('Applying as: {0}', [profile?.name || user?.display_name || tx('Blu Professional')])}
              </p>
              <p className="text-blu-inkSecondary">
                {profile?.headline || tx('Your Blu account details will be shared')}
              </p>
              {profile && (
                <p className="text-blu-inkMuted">
                  {tx('{0} skills · {1} qualifications · {2} portfolio projects', [profile.skills.length, profile.qualifications.length, profile.projects.length])}
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div className="space-y-2 rounded-2xl border border-blu-border p-4 text-xs">
                <p className="font-bold text-blu-ink">{tx('Choose permitted contact & work details to share')}</p>
                <label className="flex cursor-pointer items-center gap-2 text-blu-inkSecondary">
                  <input
                    type="checkbox"
                    checked={shareWhatsapp}
                    onChange={(e) => setShareWhatsapp(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Share WhatsApp number with {0}', [opportunity.company?.name])}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-blu-inkSecondary">
                  <input
                    type="checkbox"
                    checked={sharePhone}
                    onChange={(e) => setSharePhone(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Share direct phone number')}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-blu-inkSecondary">
                  <input
                    type="checkbox"
                    checked={shareEmail}
                    onChange={(e) => setShareEmail(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Share email address')}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-blu-inkSecondary">
                  <input
                    type="checkbox"
                    checked={sharePortfolio}
                    onChange={(e) => setSharePortfolio(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Include published portfolio highlights')}
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">
                  {tx('Optional Cover Note (Relevant sites, tools, or availability)')}
                </span>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder={tx('Briefly highlight relevant projects, NVQ certificates, or when you can start...')}
                  className="blu-input mt-1.5 text-xs"
                />
              </label>

              <div className="flex items-start gap-2 rounded-xl bg-blu-ice p-3 text-[11px] text-[#1E3A8A]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blu-electric" />
                <span>
                  {tx('NIC images, selfies, and private verification documents are strictly excluded from employer applications.')}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold text-blu-ink"
                >
                  {tx('Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? tx('Submitting...') : tx('Submit Application')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
