'use client';

import { useState } from 'react';
import Link from 'next/link';
import { isAdminUser, useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { PostComposer } from '@/components/posts/PostComposer';
import { PostFeed } from '@/components/posts/PostFeed';
import type { ProfessionalProfileDetail } from '@/types/pro';

export function ProDashboardPostsTab({ profile }: { profile: ProfessionalProfileDetail | null }) {
  const tx = useT();
  const { user } = useAuth();
  const asTeam = isAdminUser(user) && !profile?.published;
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="max-w-2xl space-y-6">
      {profile?.published || asTeam ? (
        <PostComposer asTeam={asTeam} onPosted={() => setReloadKey((k) => k + 1)} />
      ) : (
        <div className="rounded-2xl border border-blu-border bg-white p-6 text-sm text-blu-inkSecondary">
          <p>{tx('Publish your profile first. Your posts appear on your public profile.')}</p>
          <Link href="/onboarding" className="mt-3 inline-block font-semibold text-blu-electric hover:underline">
            {tx('Publish Profile')}
          </Link>
        </div>
      )}
      <h2 className="font-display text-base font-bold text-blu-ink">{tx('Your posts')}</h2>
      <PostFeed
        endpoint="/api/v1/me/posts"
        showAuthor={false}
        manage
        reloadKey={reloadKey}
        emptyText={tx('You have not posted anything yet.')}
      />
    </div>
  );
}
