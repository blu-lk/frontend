'use client';

import { useState } from 'react';
import Link from 'next/link';
import { isAdminUser, useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { feedEndpoint, feedHref, type FeedFilters } from '@/lib/post-helpers';
import { PostComposer } from '@/components/posts/PostComposer';
import { PostFeed } from '@/components/posts/PostFeed';
import { WorkUpdatesDemoPreviewSection } from '@/components/showcase/SectionDemoPreviews';
import type { WorkPostPage } from '@/types/pro';

export function UpdatesFeed({
  initial,
  filters,
  tradeName,
}: {
  initial?: WorkPostPage;
  filters: FeedFilters;
  tradeName?: string;
}) {
  const tx = useT();
  const { user, loading } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);
  const published = Boolean(user?.professional_profile?.published);
  const asTeam = isAdminUser(user) && !published;
  const filtered = Boolean(filters.q || filters.category || filters.kind);
  const endpoint = feedEndpoint(filters);

  return (
    <div className="space-y-5">
      {published || asTeam ? (
        <PostComposer asTeam={asTeam} startClosed onPosted={() => setReloadKey((k) => k + 1)} />
      ) : (
        !loading && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-blu-charcoal p-5 text-white sm:p-6">
            <div className="min-w-0 flex-1 basis-56">
              <h2 className="font-display text-lg font-bold">{tx('Show people what you can do')}</h2>
              <p className="mt-1 text-sm text-blu-darkSecondary">{tx('Share photos of your work so employers can find you.')}</p>
            </div>
            <Link
              href={user ? '/onboarding' : '/dashboard?tab=posts'}
              className="inline-flex min-h-[44px] items-center rounded-full bg-blu-electric px-5 text-sm font-semibold text-white hover:bg-blu-electricHover"
            >
              {tx('Share your work')}
            </Link>
          </section>
        )
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="min-w-0 break-words font-display text-lg font-bold text-blu-ink">
          {filters.q ? tx('Results for “{0}”', [filters.q]) : tradeName || tx('Latest posts')}
          {filters.q && tradeName && <span className="font-normal text-blu-inkSecondary"> · {tradeName}</span>}
        </h2>
        {filtered && (
          <Link href="/updates" scroll={false} className="text-sm font-semibold text-blu-electric hover:underline">
            {tx('Show all posts')}
          </Link>
        )}
      </div>
      <PostFeed
        key={endpoint}
        endpoint={endpoint}
        initial={initial}
        reloadKey={reloadKey}
        manage
        emptyText={
          filters.q
            ? tx('Nothing found. Check the spelling or try fewer words.')
            : filters.kind && !filters.category
              ? tx('Nothing here yet.')
              : filters.category
                ? tx('No posts for this trade yet.')
                : tx('No work updates yet. Be the first to share your work.')
        }
        emptyLink={filtered ? { href: feedHref({ q: '', kind: '', category: '' }), label: tx('Show all posts') } : undefined}
        emptyExtra={!filters.q ? <WorkUpdatesDemoPreviewSection /> : undefined}
      />
    </div>
  );
}
