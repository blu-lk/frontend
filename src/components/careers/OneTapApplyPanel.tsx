'use client';

import { useEffect, useState } from 'react';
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
        if (res.my_application) {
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
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!opportunity.accepting_applications) {
    return (
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-7">
        <p className="font-display text-lg font-extrabold text-[#111318]">Applications Closed</p>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
          This vacancy is closed or expired and is no longer accepting applications.
        </p>
        <Link
          href="/jobs"
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#1D212A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0055FF]"
        >
          Browse Open Roles
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-5 rounded-3xl border border-[#E5E7EB] bg-white p-7">
        <h2 className="font-display text-xl font-extrabold text-[#111318]">
          Apply with your Blu Profile
        </h2>
        <p className="text-[15px] leading-relaxed text-[#4B5563]">
          Submit your verified skills, experience, NVQ qualifications, and selected portfolio
          projects in one tap. Private NIC scans and selfies are never shared.
        </p>

        {applied ? (
          <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Application Submitted ({applicationStatus.replace('_', ' ')})
            </div>
            <p className="text-emerald-800">
              Track employer updates or withdraw your application anytime in your dashboard.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex font-bold text-[#0055FF] hover:underline"
            >
              Open My Applications →
            </Link>
          </div>
        ) : authenticated ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0055FF] px-6 py-3.5 text-base font-semibold text-white transition hover:bg-[#0044CC]"
            >
              <Send className="h-4 w-4" />
              One-Tap Apply with Blu Profile
            </button>
            <button
              type="button"
              onClick={toggleSave}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-6 py-3 text-sm font-semibold text-[#111318] hover:border-[#1D212A]"
            >
              {saved ? <BookmarkCheck className="h-4 w-4 text-[#0055FF]" /> : <Bookmark className="h-4 w-4" />}
              {saved ? 'Saved to My Opportunities' : 'Save Opportunity'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <Link
              href={`/sign-in?next=${encodeURIComponent(`/jobs/${opportunity.slug}`)}`}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#0055FF] px-6 py-3.5 text-base font-semibold text-white hover:bg-[#0044CC]"
            >
              Sign In to Apply
            </Link>
            <Link
              href={`/sign-up?next=${encodeURIComponent(`/jobs/${opportunity.slug}`)}`}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#D2D2D7] bg-white px-6 py-3 text-sm font-semibold text-[#111318] hover:border-[#1D212A]"
            >
              Create Free Blu Profile
            </Link>
          </div>
        )}

        <div className="flex items-start gap-2.5 border-t border-[#E5E7EB] pt-4 text-xs leading-relaxed text-[#525866]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#0055FF]" />
          <span>
            Blu captures a snapshot of your permitted profile fields when you apply. Future profile
            edits will not alter submitted records.
          </span>
        </div>
      </div>

      {/* One-Tap Application Preview & Privacy Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0055FF]">
                One-Tap Professional Application
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-[#111318]">
                {opportunity.title}
              </h3>
              <p className="text-xs text-[#525866]">
                {opportunity.company?.name} · {opportunity.district}, Sri Lanka
              </p>
            </div>

            {/* Live Snapshot Preview */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-4 text-xs space-y-1.5">
              <p className="font-bold text-[#111318]">
                Applying as: {profile?.name || user?.display_name || 'Blu Professional'}
              </p>
              <p className="text-[#525866]">
                {profile?.headline || 'Your Blu account details will be shared'}
              </p>
              {profile && (
                <p className="text-[#6E6E73]">
                  {profile.skills.length} skills · {profile.qualifications.length} qualifications ·{' '}
                  {profile.projects.length} portfolio projects
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div className="space-y-2 rounded-2xl border border-[#E5E7EB] p-4 text-xs">
                <p className="font-bold text-[#111318]">Choose permitted contact &amp; work details to share</p>
                <label className="flex cursor-pointer items-center gap-2 text-[#374151]">
                  <input
                    type="checkbox"
                    checked={shareWhatsapp}
                    onChange={(e) => setShareWhatsapp(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0055FF]"
                  />
                  Share WhatsApp number with {opportunity.company?.name}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-[#374151]">
                  <input
                    type="checkbox"
                    checked={sharePhone}
                    onChange={(e) => setSharePhone(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0055FF]"
                  />
                  Share direct phone number
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-[#374151]">
                  <input
                    type="checkbox"
                    checked={shareEmail}
                    onChange={(e) => setShareEmail(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0055FF]"
                  />
                  Share email address
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-[#374151]">
                  <input
                    type="checkbox"
                    checked={sharePortfolio}
                    onChange={(e) => setSharePortfolio(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0055FF]"
                  />
                  Include published portfolio highlights
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">
                  Optional Cover Note (Relevant sites, tools, or availability)
                </span>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Briefly highlight relevant projects, NVQ certificates, or when you can start..."
                  className="blu-input mt-1.5 text-xs"
                />
              </label>

              <div className="flex items-start gap-2 rounded-xl bg-[#F5F9FF] p-3 text-[11px] text-[#1E3A8A]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0055FF]" />
                <span>
                  NIC images, selfies, and private verification documents are strictly excluded from
                  employer applications.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#D2D2D7] px-4 py-2 text-xs font-semibold text-[#111318]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0044CC] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
