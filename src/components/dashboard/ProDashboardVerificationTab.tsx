'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info, ShieldCheck, Upload } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { ProfessionalProfileDetail } from '@/types/pro';

export function ProDashboardVerificationTab({
  profile,
  onProfileUpdated,
}: {
  profile: ProfessionalProfileDetail;
  onProfileUpdated: () => Promise<void>;
}) {
  const [docs, setDocs] = useState<
    { id: number; verification_type: string; document_type: string; status: string; created_at?: string }[]
  >([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadDocs = useCallback(async () => {
    try {
      const res = await apiFetch<{ data?: typeof docs; documents?: typeof docs }>(
        '/api/v1/me/verification/documents'
      );
      setDocs(res.data || res.documents || []);
    } catch {
      setDocs([]);
    }
  }, []);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function uploadDoc(
    endpoint: string,
    fieldName: string,
    extra: Record<string, string>,
    file?: File | null
  ) {
    if (!file) return;
    setUploading(endpoint);
    setMsg('');
    setErr('');
    try {
      const fd = new FormData();
      fd.append(fieldName, file);
      for (const [k, v] of Object.entries(extra)) {
        fd.append(k, v);
      }
      await apiFetch(endpoint, { method: 'POST', body: fd });
      setMsg('Verification document uploaded securely to private storage for Blu compliance review.');
      await Promise.all([loadDocs(), onProfileUpdated()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to upload verification file.');
    } finally {
      setUploading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0055FF]">
          <ShieldCheck className="h-4 w-4" />
          Blu Verification &amp; Privacy Standards
        </div>
        <h2 className="mt-2 font-display text-xl font-bold text-[#111318]">
          Verify your identity and NVQ qualifications
        </h2>
        <p className="mt-1.5 text-sm text-[#525866]">
          Uploaded identity scans and certificates are stored strictly on Blu&apos;s private disk,
          reviewed only by authorized administrators via expiring signed links, and never displayed
          publicly.
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F7F6F2] p-3.5 text-xs text-[#525866]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0055FF]" />
          <span>{profile.verification.disclaimer}</span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E7EB] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#111318]">1. Identity Verified</span>
              {profile.verification.identity_verified && (
                <CheckCircle2 className="h-4 w-4 text-[#0055FF]" />
              )}
            </div>
            <p className="mt-1 text-xs text-[#525866]">Sri Lankan NIC + Live Selfie</p>
            <div className="mt-4 flex flex-col gap-2">
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#111318] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0055FF]">
                <Upload className="h-3.5 w-3.5" />
                {uploading === '/api/v1/me/verification/identity-id' ? 'Uploading...' : 'Upload NIC / ID'}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    uploadDoc(
                      '/api/v1/me/verification/identity-id',
                      'document',
                      { document_type: 'nic' },
                      e.target.files?.[0]
                    );
                    e.target.value = '';
                  }}
                />
              </label>
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] px-3 py-2 text-xs font-semibold text-[#111318] hover:border-[#111318]">
                <Upload className="h-3.5 w-3.5" />
                {uploading === '/api/v1/me/verification/identity-selfie' ? 'Uploading...' : 'Upload Selfie'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    uploadDoc(
                      '/api/v1/me/verification/identity-selfie',
                      'selfie',
                      {},
                      e.target.files?.[0]
                    );
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#111318]">2. Trade Verified</span>
              {profile.verification.trade_verified && (
                <CheckCircle2 className="h-4 w-4 text-[#0055FF]" />
              )}
            </div>
            <p className="mt-1 text-xs text-[#525866]">Contractor BR or Trade License</p>
            <div className="mt-4">
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] px-3 py-2 text-xs font-semibold text-[#111318] hover:border-[#111318]">
                <Upload className="h-3.5 w-3.5" />
                {uploading === '/api/v1/me/verification/trade-document'
                  ? 'Uploading...'
                  : 'Upload Trade Proof'}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    uploadDoc(
                      '/api/v1/me/verification/trade-document',
                      'document',
                      { document_type: 'trade_registration' },
                      e.target.files?.[0]
                    );
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#111318]">3. Qualification Verified</span>
              {profile.verification.qualification_verified && (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              )}
            </div>
            <p className="mt-1 text-xs text-[#525866]">NVQ / TVEC / CGTTI / VTA Cert</p>
            <div className="mt-4">
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] px-3 py-2 text-xs font-semibold text-[#111318] hover:border-[#111318]">
                <Upload className="h-3.5 w-3.5" />
                {uploading === '/api/v1/me/verification/qualification-certificate'
                  ? 'Uploading...'
                  : 'Upload NVQ Certificate'}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    uploadDoc(
                      '/api/v1/me/verification/qualification-certificate',
                      'certificate',
                      { document_type: 'nvq_certificate' },
                      e.target.files?.[0]
                    );
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>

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

      {/* Submitted Verification Documents List */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
        <h3 className="font-display text-sm font-bold text-[#111318]">
          Submitted Verification Documents ({docs.length})
        </h3>
        {docs.length === 0 ? (
          <p className="mt-2 text-xs text-[#6E6E73]">No documents uploaded yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-[#F0F0F2] text-xs">
            {docs.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-semibold text-[#111318]">{d.document_type}</span>
                  <span className="ml-2 text-[#6E6E73]">({d.verification_type})</span>
                </div>
                <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 font-semibold capitalize text-[#111318]">
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
