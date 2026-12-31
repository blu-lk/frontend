'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';

/** Asks once more before removing something that cannot be brought back. */
export function DeleteForever({
  path,
  note,
  onDeleted,
  onError,
}: {
  path: string;
  note: string;
  onDeleted: () => void | Promise<void>;
  onError: (message: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    onError('');
    try {
      await apiFetch(path, {
        method: 'DELETE',
        body: JSON.stringify({ reason: note.trim() || 'Removed by Blu moderation for a policy violation.' }),
      });
      await onDeleted();
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Unable to delete this.');
      setBusy(false);
      setConfirming(false);
    }
  }

  return confirming ? (
    <span className="flex items-center gap-1.5">
      <button type="button" disabled={busy} onClick={remove} className="rounded-full bg-rose-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50">
        {busy ? 'Deleting...' : 'Delete forever'}
      </button>
      <button type="button" disabled={busy} onClick={() => setConfirming(false)} className="rounded-full border border-blu-borderStrong px-3 py-1.5 font-semibold">
        Cancel
      </button>
    </span>
  ) : (
    <button type="button" onClick={() => setConfirming(true)} className="rounded-full border border-rose-200 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-50">
      Delete
    </button>
  );
}
