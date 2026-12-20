'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { ProfessionalProfileDetail } from '@/types/pro';

export function ProDashboardSettingsTab({
  profile,
  onProfileUpdated,
}: {
  profile: ProfessionalProfileDetail | null;
  onProfileUpdated: () => Promise<void>;
}) {
  const router = useRouter();
  const { logout } = useAuth();

  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>(
    profile?.visibility || 'private'
  );
  const [consent, setConsent] = useState(false);
  const needsConsent = visibility !== 'private' && !profile?.published;
  const [indexable, setIndexable] = useState(Boolean(profile?.indexable));
  const [showWhatsapp, setShowWhatsapp] = useState(
    Boolean(profile?.contact_preferences?.show_whatsapp ?? false)
  );
  const [showPhone, setShowPhone] = useState(Boolean(profile?.contact_preferences?.show_phone));
  const [showEmail, setShowEmail] = useState(Boolean(profile?.contact_preferences?.show_email));
  const [allowEmployer, setAllowEmployer] = useState(
    Boolean(profile?.contact_preferences?.allow_employer_contact ?? true)
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showChangePw, setShowChangePw] = useState(false);

  const [closePassword, setClosePassword] = useState('');
  const [showClosePw, setShowClosePw] = useState(false);
  const [legacyArchive, setLegacyArchive] = useState<{
    bookings: { id: number; date: string; status: string; total_amount: number }[];
    payments: { id: number; total_amount: number; payment_type: string; payment_status: string }[];
  }>({ bookings: [], payments: [] });

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ data?: typeof legacyArchive }>('/api/v1/me/legacy-archive')
      .then((res) => {
        if (res.data) setLegacyArchive(res.data);
      })
      .catch(() => {});
  }, []);

  async function savePrivacySettings() {
    if (!profile || (needsConsent && !consent)) return;
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          visibility,
          indexable: visibility === 'public' ? indexable : false,
          contact_preferences: {
            show_whatsapp: showWhatsapp,
            show_phone: showPhone,
            show_email: showEmail,
            allow_employer_contact: allowEmployer,
          },
        }),
      });
      if (visibility === 'private' && profile.published) {
        await apiFetch('/api/v1/me/profile/unpublish', { method: 'POST' });
      }
      if (visibility !== 'private' && !profile.published) {
        await apiFetch('/api/v1/me/profile/opt-in-publish', {
          method: 'POST',
          body: JSON.stringify({
            publication_consent: consent,
            visibility,
            indexable: visibility === 'public' ? indexable : false,
          }),
        });
      }
      setMsg('Privacy and visibility preferences saved.');
      await onProfileUpdated();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to save privacy preferences.');
    } finally {
      setBusy(false);
    }
  }

  async function handleUnpublish() {
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/me/profile/unpublish', { method: 'POST' });
      setConsent(false);
      setVisibility('private');
      setIndexable(false);
      setMsg('Profile unpublished. It is now hidden from public search and directory.');
      await onProfileUpdated();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to unpublish profile.');
    } finally {
      setBusy(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErr('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/me/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMsg('Password updated and other active sessions signed out.');
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to change password.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCloseAccount(e: React.FormEvent) {
    e.preventDefault();
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Are you sure you want to permanently close your Blu account? Your profile, portfolios, and KYC scans will be removed.')
    ) {
      return;
    }
    setBusy(true);
    setErr('');
    try {
      await apiFetch('/api/v1/me/close-account', {
        method: 'POST',
        body: JSON.stringify({ password: closePassword }),
      });
      await logout();
      router.push('/');
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to close account.');
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      {/* Visibility & Contact Privacy */}
      {profile && (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#111318]">
                Profile Visibility, Search Indexing &amp; Contact Privacy
              </h2>
              <p className="text-xs text-[#6E6E73]">
                Control whether your profile appears in Blu directory, Google search, and which
                contact channels are revealed.
              </p>
            </div>
            {profile.published && (
              <button
                type="button"
                disabled={busy}
                onClick={handleUnpublish}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Unpublish Profile
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2.5 rounded-xl bg-[#F7F6F2] p-4 text-xs">
              <p className="font-bold text-[#111318]">Visibility</p>
              <select
                aria-label="Profile visibility"
                value={visibility}
                onChange={(e) => { setConsent(false); setVisibility(e.target.value as typeof visibility); }}
                className="blu-input text-xs"
              >
                <option value="public">Public (Directory + Shareable Link)</option>
                <option value="unlisted">Unlisted (Direct Blu Card Link Only)</option>
                <option value="private">Private Draft (Hidden Everywhere)</option>
              </select>
              <label className="flex cursor-pointer items-center gap-2 pt-1 text-[#374151]">
                <input
                  type="checkbox"
                  disabled={visibility !== 'public'}
                  checked={indexable}
                  onChange={(e) => setIndexable(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0055FF]"
                />
                Allow search engine indexing (Google / Bing)
              </label>
            </div>

            <div className="space-y-2 rounded-xl bg-[#F7F6F2] p-4 text-xs">
              <p className="font-bold text-[#111318]">Public Contact Reveal</p>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={showWhatsapp}
                  onChange={(e) => setShowWhatsapp(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0055FF]"
                />
                Allow WhatsApp reveal on profile &amp; Blu Card
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={showPhone}
                  onChange={(e) => setShowPhone(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0055FF]"
                />
                Allow direct phone reveal
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={showEmail}
                  onChange={(e) => setShowEmail(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0055FF]"
                />
                Allow email reveal
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={allowEmployer}
                  onChange={(e) => setAllowEmployer(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0055FF]"
                />
                Allow employer contact requests
              </label>
            </div>
          </div>

          {needsConsent && (
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              I agree to publish my profile {visibility === 'public' ? 'in the public directory' : 'for anyone with the link'} with these contact settings.
            </label>
          )}
          <button
            type="button"
            disabled={busy || (needsConsent && !consent)}
            onClick={savePrivacySettings}
            className="rounded-full bg-[#0055FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0044CC]"
          >
            Save Privacy Settings
          </button>
        </div>
      )}

      {/* Password Rotation */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#111318]">
            <Lock className="h-4 w-4 text-[#0055FF]" />
            Change Password &amp; Rotate Sessions
          </div>
          <button
            type="button"
            onClick={() => setShowChangePw((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#525866] hover:border-[#111318] hover:text-[#111318]"
          >
            {showChangePw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showChangePw ? 'Hide passwords' : 'Show passwords'}
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type={showChangePw ? 'text' : 'password'}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="blu-input text-xs"
          />
          <input
            type={showChangePw ? 'text' : 'password'}
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (8+ chars)"
            className="blu-input text-xs"
          />
          <input
            type={showChangePw ? 'text' : 'password'}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="blu-input text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-[#111318] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0055FF]"
        >
          Update Password
        </button>
      </form>

      {/* Read-Only Legacy Archive */}
      {(legacyArchive.bookings.length > 0 || legacyArchive.payments.length > 0) && (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
          <h3 className="font-display text-sm font-bold text-[#111318]">
            Historical Marketplace Archive (Read-Only)
          </h3>
          <p className="mt-1 text-xs text-[#525866]">
            {legacyArchive.bookings.length} historical booking(s) and {legacyArchive.payments.length}{' '}
            payment record(s) safely preserved.
          </p>
        </div>
      )}

      {/* Account Closure */}
      <form
        onSubmit={handleCloseAccount}
        className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-rose-700">
          <ShieldAlert className="h-4 w-4" />
          Close Account &amp; Remove Public Profile
        </div>
        <p className="text-xs leading-relaxed text-rose-800/80">
          Closing your account immediately revokes all sessions, permanently removes your public Blu
          Profile, portfolio photos, and private verification scans, and scrubs personal identifiers.
          Blu retains historical financial records for accounting and reconciliation.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <div className="relative w-full max-w-xs">
            <input
              type={showClosePw ? 'text' : 'password'}
              required
              value={closePassword}
              onChange={(e) => setClosePassword(e.target.value)}
              placeholder="Confirm password to close account"
              className="blu-input bg-white pr-16 text-xs"
            />
            <button
              type="button"
              onClick={() => setShowClosePw((v) => !v)}
              aria-label={showClosePw ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded px-1.5 py-1 text-[11px] font-semibold text-[#525866] hover:text-[#111318]"
            >
              {showClosePw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showClosePw ? 'Hide' : 'Show'}</span>
            </button>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Close Account Permanently
          </button>
        </div>
      </form>
    </div>
  );
}
