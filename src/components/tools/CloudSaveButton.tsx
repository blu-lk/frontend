'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { Cloud, Check, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { ToolWorkspaceItem } from '@/types/blu';

export function CloudSaveButton({
  kind,
  title,
  payload,
}: {
  kind: ToolWorkspaceItem['kind'];
  title: string;
  payload: Record<string, unknown>;
}) {
  const tx = useT();
  const { user, token } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // Keep public tool headers completely uncluttered for guest visitors.
  if (!user || !token) return null;

  async function save() {
    if (!token) return;
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await apiFetch('/api/tools-workspace/items', {
        method: 'POST',
        token,
        body: JSON.stringify({
          kind,
          title: title.trim() || `Untitled ${kind}`,
          payload,
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Save failed'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="blu-btn-primary !py-2 !px-3.5 !text-xs"
      >
        {saving ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : saved ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <Cloud className="h-3.5 w-3.5" />
        )}
        {saving ? tx('Saving...') : saved ? tx('Saved to Cloud') : tx('Save to Cloud')}
      </button>
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </div>
  );
}
