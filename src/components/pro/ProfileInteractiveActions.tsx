'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import {
  Check,
  Copy,
  Download,
  Flag,
  Mail,
  MessageCircle,
  Phone,
  QrCode,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { downloadProfessionalCvPdf } from '@/lib/cv-pdf';
import type { ProfessionalProfileDetail } from '@/types/pro';

export function ProfileInteractiveActions({
  profile,
}: {
  profile: ProfessionalProfileDetail;
}) {
  const tx = useT();
  const [contact, setContact] = useState<{
    phone?: string | null;
    whatsapp?: string | null;
    whatsapp_url?: string | null;
    email?: string | null;
  } | null>(null);
  const [revealing, setRevealing] = useState(false);
  const [exportingCv, setExportingCv] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('impersonation');
  const [reportDetails, setReportDetails] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [reportError, setReportError] = useState('');

  const [siteUrl, setSiteUrl] = useState(
    (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '')
  );
  useEffect(() => {
    setSiteUrl(window.location.origin);
  }, []);

  useEffect(() => {
    if (!reportOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReportOpen(false);
        setReportSent(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reportOpen]);
  const canonicalUrl = `${siteUrl}/in/${profile.slug}`;

  const hasAnyContact =
    profile.contact_availability.whatsapp ||
    profile.contact_availability.phone ||
    profile.contact_availability.email;

  const handleRevealContact = async () => {
    setRevealing(true);
    try {
      const res = await apiFetch<{
        contact: {
          phone?: string | null;
          whatsapp?: string | null;
          whatsapp_url?: string | null;
          email?: string | null;
        };
      }>(`/api/v1/professionals/${profile.slug}/contact-reveal`, {
        method: 'POST',
        token: null,
      });
      setContact(res.contact);
    } finally {
      setRevealing(false);
    }
  };

  const handleDownloadCv = async () => {
    setExportingCv(true);
    try {
      let permitted = contact;
      if (!permitted && hasAnyContact) {
        try {
          const res = await apiFetch<{
            contact: { phone?: string | null; whatsapp?: string | null; email?: string | null };
          }>(`/api/v1/professionals/${profile.slug}/contact-reveal`, {
            method: 'POST',
            token: null,
          });
          permitted = res.contact;
          setContact(res.contact);
        } catch {
          permitted = null;
        }
      }
      await downloadProfessionalCvPdf(profile, permitted ?? undefined);
    } finally {
      setExportingCv(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${profile.name}${profile.headline ? ` · ${profile.headline}` : ''}\nView Blu Professional Profile & Portfolio: ${canonicalUrl}`
  )}`;

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportError('');
    try {
      await apiFetch('/api/v1/reports', {
        method: 'POST',
        token: null,
        body: JSON.stringify({
          reportable_type: 'profile',
          reportable_id: profile.id,
          reason: reportReason,
          details: reportDetails.trim() || undefined,
          reporter_email: reportEmail.trim() || undefined,
        }),
      });
      setReportSent(true);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : tx('Unable to submit report.'));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/in/${profile.slug}/card`}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
        >
          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('Blu Card & QR')}
        </Link>

        <button
          type="button"
          onClick={handleDownloadCv}
          disabled={exportingCv}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-charcoal2 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2 disabled:opacity-60"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          {exportingCv ? tx('Preparing PDF CV…') : tx('Download PDF CV')}
        </button>

        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-2 text-xs font-semibold text-blu-ink transition-[border-color,color,transform] duration-150 hover:border-emerald-600 hover:text-emerald-700 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
        >
          <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          {tx('Share on WhatsApp')}
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-2 text-xs font-semibold text-blu-ink transition-[border-color,transform] duration-150 hover:border-blu-ink active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          <span aria-live="polite">{copied ? tx('Copied') : tx('Copy Link')}</span>
        </button>

        {hasAnyContact && !contact && (
          <button
            type="button"
            onClick={handleRevealContact}
            disabled={revealing}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blu-electric bg-blu-electric/5 px-3.5 py-2 text-xs font-semibold text-blu-electric transition-[background-color,color,transform] duration-150 hover:bg-blu-electric hover:text-white active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            {revealing ? tx('Loading…') : tx('Show Contact')}
          </button>
        )}

        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-full px-2.5 py-2 text-xs font-medium text-blu-inkMuted transition-colors duration-150 hover:bg-blu-iceSubtle hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          title={tx('Report profile')}
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('Report')}
        </button>
      </div>

      {/* Revealed Permitted Contact Box */}
      {contact && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-blu-border bg-blu-warm px-4 py-3 text-xs">
          {contact.whatsapp && (
            <a
              href={contact.whatsapp_url || '#'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {tx('WhatsApp: {0}', [contact.whatsapp])}
            </a>
          )}
          {contact.phone && (
            <a
              href={`tel:${contact.phone}`}
              className="inline-flex items-center gap-1.5 font-semibold text-blu-ink hover:underline"
            >
              <Phone className="h-3.5 w-3.5 text-blu-electric" />
              {contact.phone}
            </a>
          )}
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-1.5 font-semibold text-blu-ink hover:underline"
            >
              <Mail className="h-3.5 w-3.5 text-blu-electric" />
              {contact.email}
            </a>
          )}
          {!contact.whatsapp && !contact.phone && !contact.email && (
            <span className="text-blu-inkSecondary">
              {tx('This professional has kept direct contact details private.')}
            </span>
          )}
        </div>
      )}

      {/* Report Profile Modal (portaled to body so parent z-index/transform never traps it) */}
      {reportOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="blu-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-blu-charcoal/60 p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setReportOpen(false);
                setReportSent(false);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-profile-title"
              className="blu-modal-surface w-full max-w-md rounded-2xl bg-white p-6 shadow-blu-elevated"
            >
              <div className="flex items-center justify-between border-b border-blu-border pb-3">
                <h3 id="report-profile-title" className="font-display text-base font-bold text-blu-ink">
                  {tx('Report Professional Profile')}
                </h3>
                <button
                  type="button"
                  aria-label={tx('Close dialog')}
                  onClick={() => {
                    setReportOpen(false);
                    setReportSent(false);
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-blu-inkMuted transition-[background-color,transform] duration-150 hover:bg-blu-iceSubtle active:scale-[0.95] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {reportSent ? (
                <div role="status" aria-live="polite" className="py-6 text-center">
                  <p className="font-display text-base font-bold text-emerald-700">
                    {tx('Report submitted to Blu moderation')}
                  </p>
                  <p className="mt-1.5 text-xs text-blu-inkSecondary">
                    {tx('Our compliance team will review this profile and record any action taken.')}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="mt-4 space-y-3.5">
                  {reportError && (
                    <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {reportError}
                    </p>
                  )}
                  <label className="block">
                    <span className="text-xs font-semibold text-blu-ink">{tx('Reason')}</span>
                    <select
                      name="reason"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="blu-input mt-1 text-xs"
                    >
                      <option value="impersonation">{tx('Impersonation / Fake identity')}</option>
                      <option value="stolen_photo">{tx('Stolen work photos / False portfolio')}</option>
                      <option value="privacy_violation">{tx('Property or person privacy concern')}</option>
                      <option value="fake_profile">{tx('Spam or fraudulent profile')}</option>
                      <option value="inappropriate">{tx('Inappropriate content')}</option>
                      <option value="other">{tx('Other')}</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-blu-ink">{tx('Details')}</span>
                    <textarea
                      name="details"
                      rows={3}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder={tx('Provide clear factual details for our review team…')}
                      className="blu-input mt-1 text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-blu-ink">
                      {tx('Your Email (optional)')}
                    </span>
                    <input
                      type="email"
                      name="reporter_email"
                      autoComplete="email"
                      spellCheck={false}
                      value={reportEmail}
                      onChange={(e) => setReportEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="blu-input mt-1 text-xs"
                    />
                  </label>
                  <button
                    type="submit"
                    className="min-h-[42px] w-full rounded-full bg-blu-charcoal py-2.5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-rose-600 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                  >
                    {tx('Submit Report')}
                  </button>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
