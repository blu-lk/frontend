'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useT } from '@/lib/i18n';

export function CloseCompanyForm({
  companyId,
  companyName,
  onClosed,
}: {
  companyId: number;
  companyName: string;
  onClosed: () => Promise<void>;
}) {
  const tx = useT();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function close(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}`, {
        method: 'DELETE',
        body: JSON.stringify({ confirm_name: name.trim() }),
      });
      await onClosed();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Action failed.'));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={close} className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/50 p-6">
      <h2 className="flex items-center gap-2 text-sm font-bold text-rose-700">
        <ShieldAlert className="h-4 w-4" />
        {tx('Close this company')}
      </h2>
      <p className="text-xs leading-relaxed text-rose-800/80">
        {tx('This removes the company page, closes all its jobs and tells the applicants. Your team loses access. You cannot undo this yourself.')}
      </p>
      {err && (
        <p role="alert" className="text-xs font-semibold text-rose-700">
          {err}
        </p>
      )}
      <label className="block max-w-sm text-xs font-semibold text-[#111318]">
        {tx('Type {0} to confirm', [companyName])}
        <input required value={name} onChange={(e) => setName(e.target.value)} className="blu-input mt-1 bg-white text-xs" />
      </label>
      <button
        type="submit"
        disabled={busy || name.trim().toLowerCase() !== companyName.trim().toLowerCase()}
        className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
      >
        {tx('Close company')}
      </button>
    </form>
  );
}
