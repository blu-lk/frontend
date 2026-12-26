'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAdminUser, useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { PostComposer } from '@/components/posts/PostComposer';
import { PostFeed } from '@/components/posts/PostFeed';
import type { TradeCategoryItem, WorkPostPage } from '@/types/pro';

export function UpdatesFeed({
  initial,
  trades,
  category,
}: {
  initial?: WorkPostPage;
  trades: TradeCategoryItem[];
  category: string;
}) {
  const tx = useT();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);
  const published = Boolean(user?.professional_profile?.published);
  const asTeam = isAdminUser(user) && !published;

  return (
    <div className="mt-6 space-y-6">
      {published || asTeam ? (
        <PostComposer asTeam={asTeam} onPosted={() => setReloadKey((k) => k + 1)} />
      ) : (
        !loading && (
          <Link
            href={user ? '/onboarding' : '/dashboard?tab=posts'}
            className="inline-flex rounded-full bg-[#0055FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0044CC]"
          >
            {tx('Share your work')}
          </Link>
        )
      )}
      <select
        value={category}
        onChange={(e) => router.push(e.target.value ? `/updates?category=${e.target.value}` : '/updates', { scroll: false })}
        aria-label={tx('Show posts from')}
        className="blu-input text-base sm:text-sm"
      >
        <option value="">{tx('All trades')}</option>
        {trades.map((trade) => (
          <option key={trade.id} value={trade.slug}>
            {trade.name}
          </option>
        ))}
      </select>
      <PostFeed
        key={category}
        endpoint={`/api/v1/posts${category ? `?category=${encodeURIComponent(category)}` : ''}`}
        initial={initial}
        reloadKey={reloadKey}
        manage
        emptyText={
          category ? tx('No posts for this trade yet.') : tx('No work updates yet. Be the first to share your work.')
        }
      />
    </div>
  );
}
