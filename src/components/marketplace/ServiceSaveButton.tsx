'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Heart, Share2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export function ServiceSaveButton({
  serviceId,
  serviceName,
}: {
  serviceId: number;
  serviceName: string;
}) {
  const router = useRouter();
  const { user, token } = useAuth();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function toggleSave() {
    if (!user || !token) {
      router.push(`/sign-in?next=/services/${serviceId}`);
      return;
    }
    setBusy(true);
    try {
      await apiFetch(saved ? '/api/delete-favourite' : '/api/save-favourite', {
        method: 'POST',
        token,
        body: JSON.stringify({ service_id: serviceId, user_id: user.id }),
      });
      setSaved((v) => !v);
    } catch {
      // ignore network failure
    } finally {
      setBusy(false);
    }
  }

  async function sharePage() {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: `${serviceName} | Blu`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore share cancel
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggleSave}
        disabled={busy}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
          saved
            ? 'border-rose-200 bg-rose-50 text-rose-600'
            : 'border-[#E5E7EB] bg-white text-[#111318] hover:border-[#111318]'
        }`}
      >
        <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
        {saved ? 'Saved' : 'Save'}
      </button>

      <button
        type="button"
        onClick={sharePage}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111318] transition hover:border-[#111318]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" /> Share
          </>
        )}
      </button>
    </div>
  );
}
