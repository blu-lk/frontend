'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Plus,
  Send,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';
import type { AdminTradeCategoryRow } from '@/components/admin/AdminOperationsTabs';

export interface AdminKycDoc {
  id: number;
  user_id: number;
  verification_type: string;
  document_type: string;
  document_number?: string | null;
  issuing_authority?: string | null;
  rejection_reason?: string | null;
  original_filename?: string | null;
  file_url?: string | null;
  status: string;
  user?: {
    first_name?: string;
    last_name?: string;
    display_name?: string;
    email?: string;
    blu_profile?: { name?: string | null } | null;
  };
}

export interface AdminQualificationRow {
  id: number;
  profile_id?: number;
  title: string;
  issuer: string;
  qualification_type?: string | null;
  nvq_level?: string | null;
  certificate_ref_masked?: string | null;
  verification_status: string;
  review_note?: string | null;
  profile?: { id: number; slug: string; name: string };
  verification_document?: {
    id: number;
    original_filename?: string | null;
    file_url?: string | null;
    status?: string;
  } | null;
}

export interface AdminProfileRow {
  id: number;
  user_id: number;
  slug: string;
  name: string;
  headline: string;
  bio?: string | null;
  district?: string;
  primary_category_id?: number | null;
  trade?: string;
  years_experience?: number;
  phone?: string | null;
  whatsapp_number?: string | null;
  open_to_work?: boolean;
  available_for_contract?: boolean;
  published: boolean;
  visibility: string;
  completion_score: number;
  moderation_status: string;
  moderation_note?: string | null;
  user_status: number;
  email?: string;
}

export interface AdminCompanyRow {
  id: number;
  name: string;
  slug: string;
  tagline?: string | null;
  description?: string | null;
  industry?: string | null;
  district?: string | null;
  company_size?: string | null;
  website?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  whatsapp_number?: string | null;
  br_number_masked?: string | null;
  verification_status: string;
  moderation_status: string;
  opportunities_count?: number;
  active_memberships_count?: number;
  verification_records?: {
    id: number;
    br_reference?: string | null;
    document_type?: string;
    original_name?: string | null;
    file_url?: string | null;
    status: string;
  }[];
}

export interface AdminOpportunityRow {
  id: number;
  company_id?: number;
  slug: string;
  title: string;
  description?: string | null;
  district: string;
  location_detail?: string | null;
  employment_type: string;
  trade_category_id?: number | null;
  salary_min?: number | null;
  salary_max?: number | null;
  vacancies_count?: number | null;
  is_featured?: boolean;
  status: string;
  moderation_status: string;
  company?: { id: number; name: string; slug: string; verification_status: string } | null;
}

export interface AdminEmployerInquiry {
  id: number;
  organization_name: string;
  organization_type: string;
  contact_name: string;
  email: string;
  district?: string;
  hiring_volume?: string;
  notes?: string | null;
  status: string;
  created_at?: string;
}

export interface AdminRecommendationRow {
  id: number;
  relationship_type: string;
  evidence_level: string;
  body: string;
  status: string;
  moderation_status: string;
  recipient_profile?: { id: number; name: string; slug: string } | null;
  author?: { id: number; display_name?: string; first_name?: string; email?: string } | null;
}

export interface AdminReportRow {
  id: number;
  reportable_type: string;
  reportable_id: number;
  reason: string;
  details?: string | null;
  status: string;
  resolution_note?: string | null;
  created_at?: string;
}

type RunMutation = (key: string, fn: () => Promise<void>) => Promise<void>;

function hasPendingRecords(company: AdminCompanyRow): boolean {
  return Boolean(company.verification_records?.some((r) => r.status === 'pending'));
}

// ---------------------------------------------------------------------------
// 1. IDENTITY VERIFICATION (KYC) CRUD
// ---------------------------------------------------------------------------

export function AdminKycPanel({
  kycDocs,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
  clearReviewNote,
}: {
  kycDocs: AdminKycDoc[];
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  reviewNote: string;
  clearReviewNote: () => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState({
    status: 'pending',
    document_type: '',
    document_number: '',
    issuing_authority: '',
    rejection_reason: '',
  });

  function startEdit(d: AdminKycDoc) {
    setEditingId(d.id);
    setDraft({
      status: d.status,
      document_type: d.document_type || '',
      document_number: d.document_number || '',
      issuing_authority: d.issuing_authority || '',
      rejection_reason: d.rejection_reason || '',
    });
  }

  async function reviewKycDoc(id: number, action: 'verify' | 'reject') {
    const rejectNote = reviewNote.trim() || 'Document unclear, cropped, or does not match applicant details.';
    await runMutation(`kyc-${id}`, async () => {
      await apiFetch(`/api/verification/documents/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({
          rejection_reason: action === 'reject' ? rejectNote : undefined,
        }),
      });
      setFlash(`KYC Document #${id} ${action === 'verify' ? 'verified' : 'rejected'}.`);
      clearReviewNote();
    });
  }

  async function saveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    await runMutation(`kyc-edit-${id}`, async () => {
      await apiFetch(`/api/verification/documents/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: draft.status,
          document_type: draft.document_type.trim() || undefined,
          document_number: draft.document_number.trim() || null,
          issuing_authority: draft.issuing_authority.trim() || null,
          rejection_reason: draft.rejection_reason.trim() || null,
        }),
      });
      setFlash(`KYC Document #${id} updated.`);
      setEditingId(null);
    });
  }

  async function deleteDoc(d: AdminKycDoc) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        `Permanently delete KYC document #${d.id} (${d.document_type}) and remove its private scan from storage? This will also recalculate the member's verification badge.`
      )
    ) {
      return;
    }
    await runMutation(`kyc-del-${d.id}`, async () => {
      await apiFetch(`/api/verification/documents/${d.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`KYC Document #${d.id} permanently deleted.`);
      if (editingId === d.id) setEditingId(null);
      clearReviewNote();
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        Identity &amp; Tiered Verification Documents ({kycDocs.length})
      </h2>
      <p className="mt-0.5 text-xs text-blu-inkSecondary">
        Verify, reject, edit status/metadata, or permanently delete uploaded KYC scans (deletes private storage files and recalculates user badges).
      </p>
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {kycDocs.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No KYC documents in queue.</p>
        ) : (
          kycDocs.map((d) => (
            <div key={d.id} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-blu-ink">
                    {[d.user?.first_name, d.user?.last_name].filter(Boolean).join(' ') ||
                      d.user?.display_name ||
                      d.user?.email ||
                      `User #${d.user_id}`}{' '}
                    · {d.document_type}
                  </p>
                  <p className="text-blu-inkSecondary">
                    {d.verification_type} · Status: <strong>{d.status}</strong>
                  </p>
                  {d.user?.blu_profile?.name && (
                    <p className="text-blu-inkSecondary">
                      Name shown on public profile: <strong>{d.user.blu_profile.name}</strong>
                    </p>
                  )}
                  {d.rejection_reason && (
                    <p className="mt-0.5 text-rose-700">Note: {d.rejection_reason}</p>
                  )}
                  {d.file_url && (
                    <a
                      href={d.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Inspect Private KYC Document (5-min signed link)
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {d.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={mutatingKey === `kyc-${d.id}`}
                        onClick={() => reviewKycDoc(d.id, 'verify')}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                      </button>
                      <button
                        type="button"
                        disabled={mutatingKey === `kyc-${d.id}`}
                        onClick={() => reviewKycDoc(d.id, 'reject')}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => (editingId === d.id ? setEditingId(null) : startEdit(d))}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={mutatingKey === `kyc-del-${d.id}`}
                    onClick={() => deleteDoc(d)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>

              {editingId === d.id && (
                <form
                  onSubmit={(e) => saveEdit(e, d.id)}
                  className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                >
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Verification Status</span>
                    <select
                      value={draft.status}
                      onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Document Type</span>
                    <input
                      type="text"
                      value={draft.document_type}
                      onChange={(e) => setDraft((p) => ({ ...p, document_type: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Document Ref / Number</span>
                    <input
                      type="text"
                      value={draft.document_number}
                      onChange={(e) => setDraft((p) => ({ ...p, document_number: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block sm:col-span-3">
                    <span className="font-semibold text-blu-ink">Review / Rejection Reason</span>
                    <input
                      type="text"
                      value={draft.rejection_reason}
                      onChange={(e) => setDraft((p) => ({ ...p, rejection_reason: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-3">
                    <button
                      type="submit"
                      disabled={mutatingKey === `kyc-edit-${d.id}`}
                      className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white"
                    >
                      Save Document
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. NVQ & QUALIFICATIONS CRUD
// ---------------------------------------------------------------------------

export function AdminQualificationsPanel({
  qualifications,
  profiles,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
  clearReviewNote,
}: {
  qualifications: AdminQualificationRow[];
  profiles: AdminProfileRow[];
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  reviewNote: string;
  clearReviewNote: () => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newQual, setNewQual] = useState({
    profile_id: '',
    title: '',
    issuer: 'TVEC / VTA Sri Lanka',
    nvq_level: 'Level 4',
    certificate_ref_masked: '',
    verification_status: 'verified',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQual, setEditQual] = useState({
    title: '',
    issuer: '',
    nvq_level: '',
    verification_status: 'pending',
    review_note: '',
  });

  async function createQual(e: React.FormEvent) {
    e.preventDefault();
    await runMutation('qual-create', async () => {
      await apiFetch('/api/v1/admin/qualifications', {
        method: 'POST',
        body: JSON.stringify({
          profile_id: Number(newQual.profile_id),
          title: newQual.title.trim(),
          issuer: newQual.issuer.trim(),
          nvq_level: newQual.nvq_level.trim() || null,
          certificate_ref_masked: newQual.certificate_ref_masked.trim() || null,
          verification_status: newQual.verification_status,
        }),
      });
      setFlash(`Qualification "${newQual.title.trim()}" added.`);
      setNewQual({
        profile_id: '',
        title: '',
        issuer: 'TVEC / VTA Sri Lanka',
        nvq_level: 'Level 4',
        certificate_ref_masked: '',
        verification_status: 'verified',
      });
      setShowAdd(false);
    });
  }

  async function reviewQualification(id: number, decision: 'verified' | 'rejected') {
    const note =
      reviewNote.trim() ||
      (decision === 'verified'
        ? 'Certificate verified by Blu compliance.'
        : 'Insufficient certificate documentation.');
    await runMutation(`qual-${id}`, async () => {
      await apiFetch(`/api/v1/admin/qualifications/${id}/review`, {
        method: 'POST',
        body: JSON.stringify({ decision, note }),
      });
      setFlash(`Qualification #${id} marked ${decision}.`);
      clearReviewNote();
    });
  }

  async function saveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    await runMutation(`qual-edit-${id}`, async () => {
      await apiFetch(`/api/v1/admin/qualifications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editQual.title.trim(),
          issuer: editQual.issuer.trim(),
          nvq_level: editQual.nvq_level.trim() || null,
          verification_status: editQual.verification_status,
          review_note: editQual.review_note.trim() || null,
        }),
      });
      setFlash(`Qualification #${id} updated.`);
      setEditingId(null);
    });
  }

  async function deleteQual(q: AdminQualificationRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Permanently delete qualification "${q.title}" and any attached certificate scan?`)
    ) {
      return;
    }
    await runMutation(`qual-del-${q.id}`, async () => {
      await apiFetch(`/api/v1/admin/qualifications/${q.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Qualification "${q.title}" deleted.`);
      if (editingId === q.id) setEditingId(null);
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-blu-ink">
            NVQ &amp; Trade Qualification Reviews ({qualifications.length})
          </h2>
          <p className="mt-0.5 text-xs text-blu-inkSecondary">
            Add, verify, edit, or delete NVQ / TVEC / trade license credentials on professional profiles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
        >
          <Plus className="h-3.5 w-3.5" />
          {showAdd ? 'Close Form' : 'Add Qualification'}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={createQual}
          className="mt-4 grid gap-3 rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs sm:grid-cols-2"
        >
          <label className="block">
            <span className="font-semibold text-blu-ink">Professional Profile *</span>
            <select
              required
              value={newQual.profile_id}
              onChange={(e) => setNewQual((p) => ({ ...p, profile_id: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="">Select profile...</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (/in/{p.slug})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Qualification Title *</span>
            <input
              type="text"
              required
              value={newQual.title}
              onChange={(e) => setNewQual((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. National Certificate in Electrical Wiring"
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Issuing Authority *</span>
            <input
              type="text"
              required
              value={newQual.issuer}
              onChange={(e) => setNewQual((p) => ({ ...p, issuer: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">NVQ Level</span>
            <input
              type="text"
              value={newQual.nvq_level}
              onChange={(e) => setNewQual((p) => ({ ...p, nvq_level: e.target.value }))}
              placeholder="Level 3 / Level 4 / Level 5"
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Certificate Reference (optional)</span>
            <input
              type="text"
              value={newQual.certificate_ref_masked}
              onChange={(e) => setNewQual((p) => ({ ...p, certificate_ref_masked: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Status</span>
            <select
              value={newQual.verification_status}
              onChange={(e) => setNewQual((p) => ({ ...p, verification_status: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="self_declared">Self-declared</option>
            </select>
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={mutatingKey === 'qual-create'}
              className="rounded-full bg-blu-charcoal px-5 py-2 font-semibold text-white hover:bg-blu-electric disabled:opacity-60"
            >
              {mutatingKey === 'qual-create' ? 'Saving...' : 'Save Qualification'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {qualifications.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No qualifications submitted yet.</p>
        ) : (
          qualifications.map((q) => (
            <div key={q.id} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-blu-ink">
                    {q.title} {q.nvq_level ? `(NVQ ${q.nvq_level})` : ''}
                  </p>
                  <p className="text-blu-inkSecondary">
                    {q.profile?.name} · {q.issuer} · Status: <strong>{q.verification_status}</strong>
                  </p>
                  {q.verification_document?.file_url ? (
                    <a
                      href={q.verification_document.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Inspect Certificate ({q.verification_document.original_filename || 'Signed link'})
                    </a>
                  ) : (
                    <p className="mt-0.5 text-[11px] text-blu-inkMuted">
                      No uploaded certificate attached (self-declared)
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {q.verification_status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={mutatingKey === `qual-${q.id}`}
                        onClick={() => reviewQualification(q.id, 'verified')}
                        className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        disabled={mutatingKey === `qual-${q.id}`}
                        onClick={() => reviewQualification(q.id, 'rejected')}
                        className="rounded-full bg-amber-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (editingId === q.id) {
                        setEditingId(null);
                      } else {
                        setEditingId(q.id);
                        setEditQual({
                          title: q.title,
                          issuer: q.issuer,
                          nvq_level: q.nvq_level || '',
                          verification_status: q.verification_status,
                          review_note: q.review_note || '',
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={mutatingKey === `qual-del-${q.id}`}
                    onClick={() => deleteQual(q)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>

              {editingId === q.id && (
                <form
                  onSubmit={(e) => saveEdit(e, q.id)}
                  className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                >
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Title</span>
                    <input
                      type="text"
                      required
                      value={editQual.title}
                      onChange={(e) => setEditQual((p) => ({ ...p, title: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Issuer</span>
                    <input
                      type="text"
                      required
                      value={editQual.issuer}
                      onChange={(e) => setEditQual((p) => ({ ...p, issuer: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">NVQ Level</span>
                    <input
                      type="text"
                      value={editQual.nvq_level}
                      onChange={(e) => setEditQual((p) => ({ ...p, nvq_level: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Status</span>
                    <select
                      value={editQual.verification_status}
                      onChange={(e) => setEditQual((p) => ({ ...p, verification_status: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="self_declared">Self-declared</option>
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-semibold text-blu-ink">Review Note</span>
                    <input
                      type="text"
                      value={editQual.review_note}
                      onChange={(e) => setEditQual((p) => ({ ...p, review_note: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-3">
                    <button
                      type="submit"
                      disabled={mutatingKey === `qual-edit-${q.id}`}
                      className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white"
                    >
                      Save Qualification
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. PROFESSIONAL PROFILE GOVERNANCE CRUD
// ---------------------------------------------------------------------------

export function AdminProfilesPanel({
  profiles,
  categories,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
  clearReviewNote,
  onModerateProfile,
  onSuspendUser,
}: {
  profiles: AdminProfileRow[];
  categories: AdminTradeCategoryRow[];
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  reviewNote: string;
  clearReviewNote: () => void;
  onModerateProfile: (id: number, action: 'restrict' | 'restore') => Promise<void>;
  onSuspendUser: (userId: number, action: 'suspend' | 'reinstate') => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState({
    name: '',
    headline: '',
    bio: '',
    district: '',
    primary_category_id: '',
    years_experience: '0',
    phone: '',
    whatsapp_number: '',
    visibility: 'public',
    published: true,
    open_to_work: false,
    available_for_contract: false,
  });

  function startEdit(p: AdminProfileRow) {
    setEditingId(p.id);
    setDraft({
      name: p.name,
      headline: p.headline || '',
      bio: p.bio || '',
      district: p.district || '',
      primary_category_id: p.primary_category_id ? String(p.primary_category_id) : '',
      years_experience: String(p.years_experience ?? 0),
      phone: p.phone || '',
      whatsapp_number: p.whatsapp_number || '',
      visibility: p.visibility || 'public',
      published: p.published,
      open_to_work: Boolean(p.open_to_work),
      available_for_contract: Boolean(p.available_for_contract),
    });
  }

  async function saveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    await runMutation(`prof-edit-${id}`, async () => {
      await apiFetch(`/api/v1/admin/profiles/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: draft.name.trim(),
          headline: draft.headline.trim(),
          bio: draft.bio.trim() || null,
          district: draft.district.trim() || null,
          primary_category_id: draft.primary_category_id ? Number(draft.primary_category_id) : null,
          years_experience: Number(draft.years_experience) || 0,
          phone: draft.phone.trim() || null,
          whatsapp_number: draft.whatsapp_number.trim() || null,
          visibility: draft.visibility,
          published: draft.published,
          open_to_work: draft.open_to_work,
          available_for_contract: draft.available_for_contract,
          moderation_note: reviewNote.trim() || undefined,
        }),
      });
      setFlash(`Professional profile #${id} updated.`);
      setEditingId(null);
      clearReviewNote();
    });
  }

  async function deleteProfile(p: AdminProfileRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        `Permanently delete public profile "${p.name}" (/in/${p.slug}), its portfolio media, and its posts? (The member's login account remains unless you also delete the account in Users.)`
      )
    ) {
      return;
    }
    await runMutation(`prof-del-${p.id}`, async () => {
      await apiFetch(`/api/v1/admin/profiles/${p.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Profile /in/${p.slug} permanently deleted.`);
      if (editingId === p.id) setEditingId(null);
      clearReviewNote();
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        Professional Profile Governance ({profiles.length})
      </h2>
      <p className="mt-0.5 text-xs text-blu-inkSecondary">
        Edit public Blu Profiles, toggle publication/restriction, suspend accounts, or permanently delete a profile.
      </p>
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {profiles.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No profiles created yet.</p>
        ) : (
          profiles.map((p) => (
            <div key={p.id} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-blu-ink">
                    {p.name}{' '}
                    <Link
                      href={`/in/${p.slug}`}
                      target="_blank"
                      className="font-mono font-normal text-blu-electric hover:underline"
                    >
                      /in/{p.slug}
                    </Link>
                  </p>
                  <p className="text-blu-inkSecondary">
                    {p.trade || 'Unassigned'} · {p.district || 'No district'} ·{' '}
                    {p.published ? 'Published' : 'Private'} ({p.visibility}) · Moderation:{' '}
                    <strong>{p.moderation_status}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (editingId === p.id ? setEditingId(null) : startEdit(p))}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  {(p.moderation_status === 'restricted' || !p.published) && (
                    <button
                      type="button"
                      disabled={mutatingKey === `prof-${p.id}`}
                      onClick={() => onModerateProfile(p.id, 'restore')}
                      className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      {p.moderation_status === 'restricted' ? 'Restore & Publish' : 'Republish'}
                    </button>
                  )}
                  {p.moderation_status !== 'restricted' && (
                    <button
                      type="button"
                      disabled={mutatingKey === `prof-${p.id}`}
                      onClick={() => onModerateProfile(p.id, 'restrict')}
                      className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      Restrict Publication
                    </button>
                  )}
                  {p.user_status === 1 ? (
                    <button
                      type="button"
                      disabled={mutatingKey === `user-${p.user_id}`}
                      onClick={() => onSuspendUser(p.user_id, 'suspend')}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-3 py-1 font-semibold text-white"
                    >
                      <ShieldAlert className="h-3 w-3" /> Suspend Account
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={mutatingKey === `user-${p.user_id}`}
                      onClick={() => onSuspendUser(p.user_id, 'reinstate')}
                      className="rounded-full bg-blu-charcoal px-3 py-1 font-semibold text-white"
                    >
                      Reinstate Account
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={mutatingKey === `prof-del-${p.id}`}
                    onClick={() => deleteProfile(p)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" /> Delete Profile
                  </button>
                </div>
              </div>

              {editingId === p.id && (
                <form
                  onSubmit={(e) => saveEdit(e, p.id)}
                  className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                >
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Display Name *</span>
                    <input
                      type="text"
                      required
                      value={draft.name}
                      onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-semibold text-blu-ink">Headline</span>
                    <input
                      type="text"
                      value={draft.headline}
                      onChange={(e) => setDraft((prev) => ({ ...prev, headline: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Primary Trade</span>
                    <select
                      value={draft.primary_category_id}
                      onChange={(e) => setDraft((prev) => ({ ...prev, primary_category_id: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="">Unassigned</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name_en}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">District</span>
                    <select
                      value={draft.district}
                      onChange={(e) => setDraft((prev) => ({ ...prev, district: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="">Select district</option>
                      {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Years Experience</span>
                    <input
                      type="number"
                      min={0}
                      max={70}
                      value={draft.years_experience}
                      onChange={(e) => setDraft((prev) => ({ ...prev, years_experience: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Phone</span>
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">WhatsApp</span>
                    <input
                      type="text"
                      value={draft.whatsapp_number}
                      onChange={(e) => setDraft((prev) => ({ ...prev, whatsapp_number: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Visibility</span>
                    <select
                      value={draft.visibility}
                      onChange={(e) => setDraft((prev) => ({ ...prev, visibility: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="public">Public (Directory + SEO)</option>
                      <option value="unlisted">Unlisted (Direct link only)</option>
                      <option value="private">Private</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-3">
                    <span className="font-semibold text-blu-ink">Bio</span>
                    <textarea
                      rows={2}
                      value={draft.bio}
                      onChange={(e) => setDraft((prev) => ({ ...prev, bio: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-3">
                    <div className="flex flex-wrap gap-4 font-semibold text-blu-ink">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={draft.published}
                          onChange={(e) => setDraft((prev) => ({ ...prev, published: e.target.checked }))}
                        />
                        Published
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={draft.open_to_work}
                          onChange={(e) => setDraft((prev) => ({ ...prev, open_to_work: e.target.checked }))}
                        />
                        Open to Work
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={draft.available_for_contract}
                          onChange={(e) =>
                            setDraft((prev) => ({ ...prev, available_for_contract: e.target.checked }))
                          }
                        />
                        Contract Ready
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={mutatingKey === `prof-edit-${p.id}`}
                        className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white"
                      >
                        Save Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. COMPANIES & VERIFICATION CRUD
// ---------------------------------------------------------------------------

export function AdminCompaniesPanel({
  companies,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
  clearReviewNote,
  onReviewVerification,
  onModerateCompany,
}: {
  companies: AdminCompanyRow[];
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  reviewNote: string;
  clearReviewNote: () => void;
  onReviewVerification: (id: number, decision: 'verified' | 'rejected') => Promise<void>;
  onModerateCompany: (id: number, moderation_status: 'active' | 'flagged' | 'suspended') => Promise<void>;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newCo, setNewCo] = useState({
    name: '',
    industry: 'Construction & MEP',
    district: 'Colombo',
    tagline: '',
    contact_email: '',
    contact_phone: '',
    website: '',
    verification_status: 'unverified',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editCo, setEditCo] = useState({
    name: '',
    industry: '',
    district: 'Colombo',
    tagline: '',
    description: '',
    contact_email: '',
    contact_phone: '',
    website: '',
    verification_status: 'unverified',
  });

  async function createCompany(e: React.FormEvent) {
    e.preventDefault();
    await runMutation('comp-create', async () => {
      await apiFetch('/api/v1/admin/companies', {
        method: 'POST',
        body: JSON.stringify({
          name: newCo.name.trim(),
          industry: newCo.industry.trim(),
          district: newCo.district,
          tagline: newCo.tagline.trim() || null,
          contact_email: newCo.contact_email.trim() || null,
          contact_phone: newCo.contact_phone.trim() || null,
          website: newCo.website.trim() || null,
          verification_status: newCo.verification_status,
        }),
      });
      setFlash(`Company "${newCo.name.trim()}" created.`);
      setNewCo({
        name: '',
        industry: 'Construction & MEP',
        district: 'Colombo',
        tagline: '',
        contact_email: '',
        contact_phone: '',
        website: '',
        verification_status: 'unverified',
      });
      setShowAdd(false);
    });
  }

  async function saveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    await runMutation(`comp-edit-${id}`, async () => {
      await apiFetch(`/api/v1/admin/companies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editCo.name.trim(),
          industry: editCo.industry.trim(),
          district: editCo.district,
          tagline: editCo.tagline.trim() || null,
          description: editCo.description.trim() || null,
          contact_email: editCo.contact_email.trim() || null,
          contact_phone: editCo.contact_phone.trim() || null,
          website: editCo.website.trim() || null,
          verification_status: editCo.verification_status,
        }),
      });
      setFlash(`Company #${id} updated.`);
      setEditingId(null);
    });
  }

  async function deleteCompany(c: AdminCompanyRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Delete company "${c.name}" and archive all its open job listings?`)
    ) {
      return;
    }
    await runMutation(`comp-del-${c.id}`, async () => {
      await apiFetch(`/api/v1/admin/companies/${c.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Company "${c.name}" deleted.`);
      if (editingId === c.id) setEditingId(null);
      clearReviewNote();
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-blu-ink">
            Companies &amp; Employer Verification ({companies.length})
          </h2>
          <p className="mt-0.5 text-xs text-blu-inkSecondary">
            Create, edit, verify business registration, suspend, or delete employer workspaces.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
        >
          <Plus className="h-3.5 w-3.5" />
          {showAdd ? 'Close Form' : 'Add Company'}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={createCompany}
          className="mt-4 grid gap-3 rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs sm:grid-cols-2"
        >
          <label className="block">
            <span className="font-semibold text-blu-ink">Company Name *</span>
            <input
              type="text"
              required
              value={newCo.name}
              onChange={(e) => setNewCo((p) => ({ ...p, name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Industry *</span>
            <input
              type="text"
              required
              value={newCo.industry}
              onChange={(e) => setNewCo((p) => ({ ...p, industry: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">District *</span>
            <select
              value={newCo.district}
              onChange={(e) => setNewCo((p) => ({ ...p, district: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Verification Status</span>
            <select
              value={newCo.verification_status}
              onChange={(e) => setNewCo((p) => ({ ...p, verification_status: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="unverified">Unverified</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Contact Email</span>
            <input
              type="email"
              value={newCo.contact_email}
              onChange={(e) => setNewCo((p) => ({ ...p, contact_email: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Contact Phone</span>
            <input
              type="text"
              value={newCo.contact_phone}
              onChange={(e) => setNewCo((p) => ({ ...p, contact_phone: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="font-semibold text-blu-ink">Tagline</span>
            <input
              type="text"
              value={newCo.tagline}
              onChange={(e) => setNewCo((p) => ({ ...p, tagline: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={mutatingKey === 'comp-create'}
              className="rounded-full bg-blu-charcoal px-5 py-2 font-semibold text-white hover:bg-blu-electric disabled:opacity-60"
            >
              {mutatingKey === 'comp-create' ? 'Creating...' : 'Create Company'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {companies.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No registered companies yet.</p>
        ) : (
          companies.map((c) => (
            <div key={c.id} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-blu-ink">
                    {c.name}{' '}
                    <Link
                      href={`/company/${c.slug}`}
                      target="_blank"
                      className="font-mono font-normal text-blu-electric hover:underline"
                    >
                      /company/{c.slug}
                    </Link>
                  </p>
                  <p className="text-blu-inkSecondary">
                    {c.industry || 'Skilled Trades'} · {c.district || 'Sri Lanka'} · Verification:{' '}
                    <strong>{c.verification_status}</strong> · Moderation:{' '}
                    <strong>{c.moderation_status}</strong> · {c.opportunities_count ?? 0} jobs
                  </p>
                  {c.verification_records && c.verification_records.length > 0 && (
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-blu-inkMuted">
                      <span>
                        BR / Registration Ref:{' '}
                        {c.verification_records
                          .map((r) => r.br_reference || r.document_type)
                          .filter(Boolean)
                          .join(', ') || 'Document uploaded'}
                      </span>
                      {c.verification_records
                        .filter((r) => Boolean(r.file_url))
                        .map((r) => (
                          <a
                            key={r.id}
                            href={r.file_url!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Inspect BR File ({r.original_name || r.document_type || `#${r.id}`})
                          </a>
                        ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (editingId === c.id) {
                        setEditingId(null);
                      } else {
                        setEditingId(c.id);
                        setEditCo({
                          name: c.name,
                          industry: c.industry || '',
                          district: c.district || 'Colombo',
                          tagline: c.tagline || '',
                          description: c.description || '',
                          contact_email: c.contact_email || '',
                          contact_phone: c.contact_phone || '',
                          website: c.website || '',
                          verification_status: c.verification_status,
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  {(c.verification_status !== 'verified' || hasPendingRecords(c)) && (
                    <button
                      type="button"
                      onClick={() => onReviewVerification(c.id, 'verified')}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {c.verification_status === 'verified' ? 'Approve New Docs' : 'Approve Verification'}
                    </button>
                  )}
                  {(c.verification_status === 'pending' || hasPendingRecords(c)) && (
                    <button
                      type="button"
                      onClick={() => onReviewVerification(c.id, 'rejected')}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700"
                    >
                      {c.verification_status === 'verified' ? 'Reject & Remove Badge' : 'Reject'}
                    </button>
                  )}
                  {c.moderation_status !== 'suspended' ? (
                    <button
                      type="button"
                      onClick={() => onModerateCompany(c.id, 'suspended')}
                      className="rounded-full bg-amber-600 px-3 py-1.5 font-semibold text-white"
                    >
                      Suspend
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onModerateCompany(c.id, 'active')}
                      className="rounded-full bg-blu-charcoal px-3 py-1.5 font-semibold text-white"
                    >
                      Restore Active
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={mutatingKey === `comp-del-${c.id}`}
                    onClick={() => deleteCompany(c)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>

              {editingId === c.id && (
                <form
                  onSubmit={(e) => saveEdit(e, c.id)}
                  className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                >
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Name</span>
                    <input
                      type="text"
                      required
                      value={editCo.name}
                      onChange={(e) => setEditCo((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Industry</span>
                    <input
                      type="text"
                      required
                      value={editCo.industry}
                      onChange={(e) => setEditCo((p) => ({ ...p, industry: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">District</span>
                    <select
                      value={editCo.district}
                      onChange={(e) => setEditCo((p) => ({ ...p, district: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Contact Email</span>
                    <input
                      type="email"
                      value={editCo.contact_email}
                      onChange={(e) => setEditCo((p) => ({ ...p, contact_email: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Contact Phone</span>
                    <input
                      type="text"
                      value={editCo.contact_phone}
                      onChange={(e) => setEditCo((p) => ({ ...p, contact_phone: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Verification</span>
                    <select
                      value={editCo.verification_status}
                      onChange={(e) => setEditCo((p) => ({ ...p, verification_status: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="unverified">Unverified</option>
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-3">
                    <span className="font-semibold text-blu-ink">Description</span>
                    <textarea
                      rows={2}
                      value={editCo.description}
                      onChange={(e) => setEditCo((p) => ({ ...p, description: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-3">
                    <button
                      type="submit"
                      disabled={mutatingKey === `comp-edit-${c.id}`}
                      className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white"
                    >
                      Save Company
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. CAREER OPPORTUNITIES CRUD
// ---------------------------------------------------------------------------

export function AdminOpportunitiesPanel({
  opportunities,
  companies,
  categories,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
  clearReviewNote,
  onModerateOpportunity,
}: {
  opportunities: AdminOpportunityRow[];
  companies: AdminCompanyRow[];
  categories: AdminTradeCategoryRow[];
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  reviewNote: string;
  clearReviewNote: () => void;
  onModerateOpportunity: (id: number, moderation_status: 'active' | 'flagged' | 'suspended') => Promise<void>;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newOpp, setNewOpp] = useState({
    company_id: '',
    title: '',
    description: '',
    district: 'Colombo',
    employment_type: 'full_time',
    trade_category_id: '',
    salary_min: '',
    salary_max: '',
    status: 'published',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editOpp, setEditOpp] = useState({
    title: '',
    description: '',
    district: 'Colombo',
    employment_type: 'full_time',
    status: 'published',
  });

  async function createOpp(e: React.FormEvent) {
    e.preventDefault();
    await runMutation('opp-create', async () => {
      await apiFetch('/api/v1/admin/opportunities', {
        method: 'POST',
        body: JSON.stringify({
          company_id: Number(newOpp.company_id),
          title: newOpp.title.trim(),
          description: newOpp.description.trim(),
          district: newOpp.district,
          employment_type: newOpp.employment_type,
          trade_category_id: newOpp.trade_category_id ? Number(newOpp.trade_category_id) : null,
          salary_min: newOpp.salary_min ? Number(newOpp.salary_min) : null,
          salary_max: newOpp.salary_max ? Number(newOpp.salary_max) : null,
          status: newOpp.status,
        }),
      });
      setFlash(`Opportunity "${newOpp.title.trim()}" created.`);
      setNewOpp({
        company_id: '',
        title: '',
        description: '',
        district: 'Colombo',
        employment_type: 'full_time',
        trade_category_id: '',
        salary_min: '',
        salary_max: '',
        status: 'published',
      });
      setShowAdd(false);
    });
  }

  async function saveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    await runMutation(`opp-edit-${id}`, async () => {
      await apiFetch(`/api/v1/admin/opportunities/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editOpp.title.trim(),
          description: editOpp.description.trim(),
          district: editOpp.district,
          employment_type: editOpp.employment_type,
          status: editOpp.status,
        }),
      });
      setFlash(`Opportunity #${id} updated.`);
      setEditingId(null);
    });
  }

  async function deleteOpp(o: AdminOpportunityRow) {
    if (typeof window !== 'undefined' && !window.confirm(`Delete opportunity "${o.title}" permanently?`)) {
      return;
    }
    await runMutation(`opp-del-${o.id}`, async () => {
      await apiFetch(`/api/v1/admin/opportunities/${o.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Opportunity "${o.title}" deleted.`);
      if (editingId === o.id) setEditingId(null);
      clearReviewNote();
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-blu-ink">
            Career Opportunities Moderation ({opportunities.length})
          </h2>
          <p className="mt-0.5 text-xs text-blu-inkSecondary">
            Post vacancies on behalf of companies, edit listings, suspend/restore, or delete opportunities.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
        >
          <Plus className="h-3.5 w-3.5" />
          {showAdd ? 'Close Form' : 'Add Opportunity'}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={createOpp}
          className="mt-4 grid gap-3 rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs sm:grid-cols-2"
        >
          <label className="block">
            <span className="font-semibold text-blu-ink">Company *</span>
            <select
              required
              value={newOpp.company_id}
              onChange={(e) => setNewOpp((p) => ({ ...p, company_id: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="">Select company...</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Job Title *</span>
            <input
              type="text"
              required
              value={newOpp.title}
              onChange={(e) => setNewOpp((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Commercial Electrician (NVQ 4)"
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">District *</span>
            <select
              value={newOpp.district}
              onChange={(e) => setNewOpp((p) => ({ ...p, district: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Employment Type</span>
            <select
              value={newOpp.employment_type}
              onChange={(e) => setNewOpp((p) => ({ ...p, employment_type: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="full_time">Full Time</option>
              <option value="part_time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="project_based">Project Based</option>
              <option value="apprenticeship">Apprenticeship</option>
              <option value="temporary">Temporary</option>
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Trade Category</span>
            <select
              value={newOpp.trade_category_id}
              onChange={(e) => setNewOpp((p) => ({ ...p, trade_category_id: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="">General</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_en}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Status</span>
            <select
              value={newOpp.status}
              onChange={(e) => setNewOpp((p) => ({ ...p, status: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="font-semibold text-blu-ink">Role Description *</span>
            <textarea
              required
              minLength={10}
              rows={3}
              value={newOpp.description}
              onChange={(e) => setNewOpp((p) => ({ ...p, description: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white p-2.5 text-xs"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={mutatingKey === 'opp-create'}
              className="rounded-full bg-blu-charcoal px-5 py-2 font-semibold text-white hover:bg-blu-electric disabled:opacity-60"
            >
              {mutatingKey === 'opp-create' ? 'Publishing...' : 'Create Opportunity'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {opportunities.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No job opportunities created yet.</p>
        ) : (
          opportunities.map((o) => (
            <div key={o.id} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-blu-ink">
                    {o.title}{' '}
                    <span className="font-normal text-blu-inkSecondary">
                      · {o.company?.name || 'Company'}
                    </span>
                  </p>
                  <p className="text-blu-inkSecondary">
                    {o.district} · {o.employment_type} · Lifecycle: <strong>{o.status}</strong> ·
                    Moderation: <strong>{o.moderation_status}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (editingId === o.id) {
                        setEditingId(null);
                      } else {
                        setEditingId(o.id);
                        setEditOpp({
                          title: o.title,
                          description: o.description || '',
                          district: o.district || 'Colombo',
                          employment_type: o.employment_type || 'full_time',
                          status: o.status || 'published',
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  {o.moderation_status !== 'suspended' ? (
                    <button
                      type="button"
                      onClick={() => onModerateOpportunity(o.id, 'suspended')}
                      className="rounded-full bg-amber-600 px-3 py-1.5 font-semibold text-white"
                    >
                      Suspend
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onModerateOpportunity(o.id, 'active')}
                      className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                    >
                      Restore
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={mutatingKey === `opp-del-${o.id}`}
                    onClick={() => deleteOpp(o)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>

              {editingId === o.id && (
                <form
                  onSubmit={(e) => saveEdit(e, o.id)}
                  className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                >
                  <label className="block sm:col-span-2">
                    <span className="font-semibold text-blu-ink">Title</span>
                    <input
                      type="text"
                      required
                      value={editOpp.title}
                      onChange={(e) => setEditOpp((p) => ({ ...p, title: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">District</span>
                    <select
                      value={editOpp.district}
                      onChange={(e) => setEditOpp((p) => ({ ...p, district: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Employment Type</span>
                    <select
                      value={editOpp.employment_type}
                      onChange={(e) => setEditOpp((p) => ({ ...p, employment_type: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="full_time">Full Time</option>
                      <option value="part_time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="project_based">Project Based</option>
                      <option value="apprenticeship">Apprenticeship</option>
                      <option value="temporary">Temporary</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Lifecycle Status</span>
                    <select
                      value={editOpp.status}
                      onChange={(e) => setEditOpp((p) => ({ ...p, status: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="closed">Closed</option>
                      <option value="archived">Archived</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-3">
                    <span className="font-semibold text-blu-ink">Description</span>
                    <textarea
                      rows={2}
                      required
                      minLength={10}
                      value={editOpp.description}
                      onChange={(e) => setEditOpp((p) => ({ ...p, description: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-3">
                    <button
                      type="submit"
                      disabled={mutatingKey === `opp-edit-${o.id}`}
                      className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white"
                    >
                      Save Opportunity
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. EMPLOYER INQUIRIES, RECOMMENDATIONS & REPORTS CRUD
// ---------------------------------------------------------------------------

export function AdminEmployerInquiriesPanel({
  inquiries,
  issuedInvites,
  mutatingKey,
  runMutation,
  setFlash,
  onConvertInvite,
}: {
  inquiries: AdminEmployerInquiry[];
  issuedInvites: Record<number, string>;
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  onConvertInvite: (id: number) => Promise<void>;
}) {
  async function setStatus(id: number, status: string) {
    await runMutation(`inq-st-${id}`, async () => {
      await apiFetch(`/api/v1/admin/employer-inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setFlash(`Inquiry #${id} marked ${status}.`);
    });
  }

  async function deleteInquiry(inq: AdminEmployerInquiry) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Delete employer inquiry from "${inq.organization_name}"?`)
    ) {
      return;
    }
    await runMutation(`inq-del-${inq.id}`, async () => {
      await apiFetch(`/api/v1/admin/employer-inquiries/${inq.id}`, { method: 'DELETE' });
      setFlash(`Employer inquiry "${inq.organization_name}" deleted.`);
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        Employer &amp; Vocational Institute Inquiries ({inquiries.length})
      </h2>
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {inquiries.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No employer inquiries yet.</p>
        ) : (
          inquiries.map((inq) => (
            <div key={inq.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <p className="font-bold text-blu-ink">
                  {inq.organization_name}{' '}
                  <span className="font-normal text-blu-inkSecondary">({inq.organization_type})</span>
                </p>
                <p className="text-blu-inkSecondary">
                  {inq.contact_name} · {inq.email} · {inq.district} · {inq.hiring_volume} ·{' '}
                  <strong>{inq.status}</strong>
                </p>
                {issuedInvites[inq.id] && (
                  <p className="mt-1 font-mono text-[11px] text-blu-electric">
                    Onboarding Link: {issuedInvites[inq.id]}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Status for ${inq.organization_name}`}
                  value={inq.status}
                  onChange={(e) => setStatus(inq.id, e.target.value)}
                  className="rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="approved">Approved</option>
                  <option value="closed">Closed</option>
                </select>
                <button
                  type="button"
                  disabled={mutatingKey === `inq-${inq.id}`}
                  onClick={() => onConvertInvite(inq.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-3.5 py-1.5 font-semibold text-white hover:bg-blu-electric"
                >
                  <Send className="h-3 w-3" />
                  Issue Invite
                </button>
                <button
                  type="button"
                  disabled={mutatingKey === `inq-del-${inq.id}`}
                  onClick={() => deleteInquiry(inq)}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminRecommendationsPanel({
  recommendations,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
  onModerate,
}: {
  recommendations: AdminRecommendationRow[];
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  reviewNote: string;
  onModerate: (id: number, status: 'active' | 'flagged' | 'removed') => Promise<void>;
}) {
  async function deleteRec(id: number) {
    if (typeof window !== 'undefined' && !window.confirm(`Permanently delete recommendation #${id}?`)) {
      return;
    }
    await runMutation(`rec-del-${id}`, async () => {
      await apiFetch(`/api/v1/admin/recommendations/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Recommendation #${id} permanently deleted.`);
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        Professional Recommendations Moderation ({recommendations.length})
      </h2>
      <p className="mt-0.5 text-xs text-blu-inkSecondary">
        LinkedIn-style written endorsements submitted by connected supervisors, employers, or peers for display on a worker&apos;s public /in/ profile. Hide or permanently delete fake or spam endorsements here.
      </p>
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {recommendations.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No recommendations submitted yet.</p>
        ) : (
          recommendations.map((rec) => (
            <div key={rec.id} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
              <div className="max-w-2xl">
                <p className="font-bold text-blu-ink">
                  For {rec.recipient_profile?.name || 'Professional'} · by{' '}
                  {rec.author?.display_name || rec.author?.email || 'Member'}
                </p>
                <p className="mt-0.5 text-blu-inkSecondary">
                  {rec.relationship_type} · Evidence: {rec.evidence_level} · Status:{' '}
                  <strong>{rec.status}</strong> · Moderation: <strong>{rec.moderation_status}</strong>
                </p>
                <p className="mt-1 text-blu-charcoal3">&ldquo;{rec.body}&rdquo;</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {rec.moderation_status !== 'removed' ? (
                  <button
                    type="button"
                    onClick={() => onModerate(rec.id, 'removed')}
                    className="rounded-full bg-amber-600 px-3 py-1.5 font-semibold text-white"
                  >
                    Hide
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onModerate(rec.id, 'active')}
                    className="rounded-full bg-blu-charcoal px-3 py-1.5 font-semibold text-white"
                  >
                    Restore
                  </button>
                )}
                <button
                  type="button"
                  disabled={mutatingKey === `rec-del-${rec.id}`}
                  onClick={() => deleteRec(rec.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminReportsPanel({
  reports,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
  onResolve,
}: {
  reports: AdminReportRow[];
  mutatingKey: string | null;
  runMutation: RunMutation;
  setFlash: (msg: string) => void;
  reviewNote: string;
  onResolve: (id: number, status: 'resolved' | 'dismissed') => Promise<void>;
}) {
  async function deleteReport(id: number) {
    if (typeof window !== 'undefined' && !window.confirm(`Permanently delete report #${id}?`)) {
      return;
    }
    await runMutation(`rep-del-${id}`, async () => {
      await apiFetch(`/api/v1/admin/reports/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Report #${id} permanently deleted.`);
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        Reported Profiles, Posts &amp; Projects ({reports.length})
      </h2>
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {reports.length === 0 ? (
          <p className="py-6 text-blu-inkMuted">No content reports submitted.</p>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <p className="font-bold text-blu-ink">
                  Report #{r.id} · {r.reportable_type} #{r.reportable_id} · {r.reason}
                </p>
                {r.details && <p className="mt-0.5 text-blu-inkSecondary">{r.details}</p>}
                <p className="mt-0.5 text-[11px] text-blu-inkMuted">Status: {r.status}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {r.status !== 'resolved' && r.status !== 'dismissed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onResolve(r.id, 'resolved')}
                      className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolve(r.id, 'dismissed')}
                      className="rounded-full border border-blu-borderStrong px-3 py-1.5 font-semibold text-blu-ink"
                    >
                      Dismiss
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={mutatingKey === `rep-del-${r.id}`}
                  onClick={() => deleteReport(r.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
