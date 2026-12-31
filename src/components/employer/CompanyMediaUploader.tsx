'use client';

import { useState } from 'react';
import { Building2, Upload } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { compressImageForUpload } from '@/lib/cv-pdf';
import { useT } from '@/lib/i18n';
import type { CompanySummary } from '@/types/pro';

/** Logo and cover photo for the public company page. */
export function CompanyMediaUploader({
  company,
  onUpdated,
}: {
  company: CompanySummary;
  onUpdated: () => Promise<void>;
}) {
  const tx = useT();
  const [busy, setBusy] = useState<'logo' | 'cover' | null>(null);
  const [error, setError] = useState('');

  async function upload(slot: 'logo' | 'cover', file?: File | null) {
    if (!file) return;
    setBusy(slot);
    setError('');
    try {
      const fd = new FormData();
      fd.append('slot', slot);
      fd.append('image', await compressImageForUpload(file, slot === 'logo' ? 800 : 1600));
      await apiFetch(`/api/v1/companies/${company.id}/media`, { method: 'POST', body: fd });
      await onUpdated();
    } catch (e) {
      setError(e instanceof Error ? e.message : tx('The file could not be uploaded. Please try again.'));
    } finally {
      setBusy(null);
    }
  }

  const button = (slot: 'logo' | 'cover', label: string) => (
    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink focus-within:ring-2 focus-within:ring-blu-electric hover:border-blu-ink">
      <Upload className="h-3.5 w-3.5" />
      {busy === slot ? tx('Uploading...') : label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy !== null}
        className="sr-only"
        onChange={(e) => {
          upload(slot, e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </label>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-blu-border">
      <div className="h-32 bg-blu-charcoal">
        {company.cover_url && (
          <img
            src={resolveMediaUrl(company.cover_url) || ''}
            alt={tx('Cover photo of {0}', [company.name])}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 bg-blu-warm p-4">
        {company.logo_url ? (
          <img
            src={resolveMediaUrl(company.logo_url) || ''}
            alt={tx('Logo of {0}', [company.name])}
            className="h-14 w-14 rounded-xl bg-white object-cover"
          />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-white">
            <Building2 className="h-6 w-6 text-blu-electric" aria-hidden="true" />
          </span>
        )}
        {button('logo', tx('Upload logo'))}
        {button('cover', tx('Upload cover photo'))}
      </div>
      {error && (
        <p role="alert" className="px-4 pb-4 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
