import type { Metadata } from 'next';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { getT } from '@/lib/i18n-server';
import { PostFeed } from '@/components/posts/PostFeed';
import { WorkerDisclaimer } from '@/components/legal/WorkerDisclaimer';
import type { WorkPostPage } from '@/types/pro';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Work Updates from Skilled Workers',
  description: 'See recent work shared by cleaners, technicians, electricians and other skilled workers across Sri Lanka.',
  alternates: { canonical: '/updates' },
};

export default async function UpdatesPage() {
  const tx = await getT();
  const initial = await apiFetch<WorkPostPage>('/api/v1/posts', { token: null, cache: 'no-store' }).catch(
    () => undefined
  );

  return (
    <div className="bg-[#F7F6F2]">
      <div className="blu-container max-w-2xl py-10 sm:py-14">
        <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">
          {tx('Work updates')}
        </h1>
        <p className="mt-2 text-base text-[#525866]">
          {tx('Recent work shared by skilled workers across Sri Lanka.')}
        </p>
        <Link
          href="/dashboard?tab=posts"
          className="mt-5 inline-flex rounded-full bg-[#0055FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0044CC]"
        >
          {tx('Share your work')}
        </Link>
        <WorkerDisclaimer className="mt-6" />
        <div className="mt-6">
          <PostFeed
            endpoint="/api/v1/posts"
            initial={initial}
            emptyText={tx('No work updates yet. Be the first to share your work.')}
          />
        </div>
      </div>
    </div>
  );
}
