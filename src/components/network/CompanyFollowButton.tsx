'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { useRouter } from 'next/navigation';
import { Bell, Check } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export function CompanyFollowButton({
  companyId,
  initialFollowing,
  initialFollowersCount,
}: {
  companyId: number;
  initialFollowing: boolean;
  initialFollowersCount: number;
}) {
  const tx = useT();
  const router = useRouter();
  const { authenticated } = useAuth();
  const [following, setFollowing] = useState(initialFollowing);
  const [count, setCount] = useState(initialFollowersCount);
  const [busy, setBusy] = useState(false);

  async function toggleFollow() {
    if (!authenticated) {
      router.push('/sign-in?next=' + encodeURIComponent(window.location.pathname));
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ followers_count?: number }>('/api/v1/network/follows', {
        method: following ? 'DELETE' : 'POST',
        body: JSON.stringify({ followable_type: 'company', followable_id: companyId }),
      });
      setFollowing(!following);
      if (typeof res.followers_count === 'number') {
        setCount(res.followers_count);
      } else {
        setCount((c) => Math.max(0, c + (following ? -1 : 1)));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={toggleFollow}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
        following
          ? 'border border-blu-ink bg-blu-charcoal text-white'
          : 'border border-blu-borderStrong bg-white text-blu-ink hover:border-blu-electric hover:text-blu-electric'
      }`}
    >
      {following ? <Check className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
      {following ? tx('Following') : tx('Follow Company')} · {count}
    </button>
  );
}
