'use client';

import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck, CheckCircle2, Clock, Info, Lock, ShieldCheck, Upload } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { compressImageForUpload } from '@/lib/cv-pdf';
import { useT } from '@/lib/i18n';
import type { ProfessionalProfileDetail } from '@/types/pro';

interface VerificationDoc {
  id: number;
  verification_type: string;
  document_type: string;
  status: 'pending' | 'verified' | 'rejected' | string;
  rejection_reason?: string | null;
}

type IdType = 'nic' | 'driving_license' | 'passport';

const ID_TYPES: { value: IdType; label: string }[] = [
  { value: 'nic', label: 'National Identity Card (NIC)' },
  { value: 'driving_license', label: 'Driving licence' },
  { value: 'passport', label: 'Passport' },
];

const DOC_LABELS: Record<string, string> = {
  nic: 'National Identity Card (NIC)',
  driving_license: 'Driving licence',
  passport: 'Passport',
  selfie: 'Selfie',
  business_license: 'Business registration or trade licence',
  skill_certificate: 'Certificate',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Being reviewed',
  verified: 'Approved',
  rejected: 'Not approved',
};

// Hosting limits a request to about 4.5 MB. Photos are compressed first; PDFs cannot be.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function ProDashboardVerificationTab({
  profile,
  onProfileUpdated,
  onOpenQualifications,
}: {
  profile: ProfessionalProfileDetail;
  onProfileUpdated: () => Promise<void>;
  onOpenQualifications: () => void;
}) {
  const tx = useT();
  const [docs, setDocs] = useState<VerificationDoc[]>([]);
  const [idType, setIdType] = useState<IdType>('nic');
  const [uploading, setUploading] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadDocs = useCallback(async () => {
    try {
      const res = await apiFetch<{ data?: VerificationDoc[] }>('/api/v1/me/verification/documents');
      setDocs(res.data || []);
    } catch {
      setDocs([]);
    }
  }, []);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function upload(slot: string, field: string, documentType: string | null, file?: File | null) {
    if (!file) return;
    setUploading(slot);
    setMsg('');
    setErr('');
    try {
      const prepared = await compressImageForUpload(file, 2200);
      if (prepared.size > MAX_UPLOAD_BYTES) {
        throw new Error(tx('This file is too large. Please use a photo or a PDF smaller than 4 MB.'));
      }
      const fd = new FormData();
      fd.append(field, prepared);
      if (documentType) fd.append('document_type', documentType);
      await apiFetch(`/api/v1/me/verification/${slot}`, { method: 'POST', body: fd });
      setMsg(tx('Uploaded. Our team will check it and update your profile.'));
      await Promise.all([loadDocs(), onProfileUpdated()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('The file could not be uploaded. Please try again.'));
    } finally {
      setUploading(null);
    }
  }

  const { identity_verified: identityVerified, trade_verified: tradeVerified } = profile.verification;
  // The API returns newest first.
  const latest = (type: string) => docs.find((d) => d.verification_type === type);

  const uploadButton = (
    slot: string,
    label: string,
    accept: string,
    onFile: (file?: File | null) => void,
    current?: VerificationDoc
  ) => (
    <div>
      <label
        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold focus-within:ring-2 focus-within:ring-blu-electric ${
          uploading
            ? 'bg-blu-border text-blu-inkSecondary'
            : 'cursor-pointer bg-blu-charcoal text-white hover:bg-blu-electric'
        }`}
      >
        <Upload className="h-3.5 w-3.5" />
        {uploading === slot ? tx('Uploading...') : current ? tx('Upload again') : label}
        <input
          type="file"
          accept={accept}
          disabled={Boolean(uploading)}
          className="sr-only"
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
      {current && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-blu-inkSecondary">
          {current.status === 'verified' ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <Clock className="h-3.5 w-3.5" />
          )}
          {tx(STATUS_LABELS[current.status] || current.status)}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-blu-border bg-white p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-blu-electric" />
          <h2 className="font-display text-xl font-bold text-blu-ink">{tx('Get your verified badge')}</h2>
        </div>
        <p className="mt-1.5 text-sm text-blu-inkSecondary">
          {tx('Send us your ID and a selfie. Our team checks them by hand, then a verified badge appears on your profile. Your documents stay private and are never shown publicly.')}
        </p>
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-blu-warm p-3.5 text-xs text-blu-inkSecondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" />
          <span>{profile.verification.disclaimer}</span>
        </div>

        {(msg || err) && (
          <p
            role={err ? 'alert' : 'status'}
            className={`mt-4 rounded-xl border px-4 py-3 text-xs font-semibold ${
              err ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {err || msg}
          </p>
        )}

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <section className="space-y-3 rounded-2xl border border-blu-border p-4">
            <h3 className="flex items-center justify-between text-sm font-bold text-blu-ink">
              {tx('1. Your identity')}
              {identityVerified && <BadgeCheck className="h-5 w-5 text-blu-electric" />}
            </h3>
            {identityVerified ? (
              <p className="text-xs text-blu-inkSecondary">{tx('Your identity is verified and your badge is on your profile.')}</p>
            ) : (
              <>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Document type')}</span>
                  <select
                    value={idType}
                    onChange={(e) => setIdType(e.target.value as IdType)}
                    className="blu-input mt-1 text-xs"
                  >
                    {ID_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {tx(type.label)}
                      </option>
                    ))}
                  </select>
                </label>
                {uploadButton(
                  'identity-id',
                  tx('Upload document'),
                  'image/jpeg,image/png,.pdf',
                  (file) => upload('identity-id', 'document_file', idType, file),
                  latest('worker_tier1_id')
                )}
                {uploadButton(
                  'identity-selfie',
                  tx('Upload selfie'),
                  'image/jpeg,image/png',
                  (file) => upload('identity-selfie', 'selfie_file', null, file),
                  latest('worker_tier1_selfie')
                )}
              </>
            )}
          </section>

          <section className="space-y-3 rounded-2xl border border-blu-border p-4">
            <h3 className="flex items-center justify-between text-sm font-bold text-blu-ink">
              {tx('2. Certificates')}
              {profile.verification.qualification_verified && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
            </h3>
            <p className="text-xs text-blu-inkSecondary">
              {tx('Add each certificate under Qualifications and upload a photo or PDF of it.')}
            </p>
            <button
              type="button"
              onClick={onOpenQualifications}
              className="inline-flex w-full items-center justify-center rounded-full border border-blu-borderStrong px-4 py-2.5 text-xs font-semibold text-blu-ink hover:border-blu-ink"
            >
              {tx('Open Qualifications')}
            </button>
          </section>

          <section className="space-y-3 rounded-2xl border border-blu-border p-4">
            <h3 className="flex items-center justify-between text-sm font-bold text-blu-ink">
              {tx('3. Business or trade licence (optional)')}
              {tradeVerified && <CheckCircle2 className="h-5 w-5 text-blu-electric" />}
            </h3>
            {identityVerified ? (
              uploadButton(
                'trade-document',
                tx('Upload document'),
                'image/jpeg,image/png,.pdf',
                (file) => upload('trade-document', 'document_file', 'business_license', file),
                latest('worker_tier2_document')
              )
            ) : (
              <p className="flex items-start gap-1.5 text-xs text-blu-inkSecondary">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {tx('Available after your identity is verified.')}
              </p>
            )}
          </section>
        </div>
      </div>

      <div className="rounded-2xl border border-blu-border bg-white p-6">
        <h3 className="font-display text-sm font-bold text-blu-ink">
          {tx('Documents you sent ({0})', [docs.length])}
        </h3>
        {docs.length === 0 ? (
          <p className="mt-2 text-xs text-blu-inkMuted">{tx('You have not sent any documents yet.')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-blu-iceSubtle text-xs">
            {docs.map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-3 py-2.5">
                <div>
                  <p className="font-semibold text-blu-ink">
                    {tx(DOC_LABELS[d.document_type] || d.document_type.replace(/_/g, ' '))}
                  </p>
                  {d.status === 'rejected' && d.rejection_reason && (
                    <p className="mt-0.5 text-rose-700">{d.rejection_reason}</p>
                  )}
                </div>
                <span className="shrink-0 rounded-full bg-blu-iceSubtle px-2.5 py-0.5 font-semibold text-blu-ink">
                  {tx(STATUS_LABELS[d.status] || d.status)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
