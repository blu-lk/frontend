import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { JOURNAL_TOPICS, toJournalItem } from '@/lib/journal';
import { JournalExplorer } from '@/components/blog/JournalExplorer';
import type { BluBlog } from '@/types/blu';
import type { WorkPostPage } from '@/types/pro';

export const metadata: Metadata = {
  title: 'Blu Journal',
  description:
    'Home care guides, repair advice and tips for skilled workers in Sri Lanka.',
  alternates: { canonical: '/blog' },
};

export const dynamic = 'force-dynamic';

export default async function BlogListPage({ searchParams }: { searchParams: Promise<{ before?: string | string[]; topic?: string | string[] }> }) {
  const tx = await getT();
  const { before: requested, topic } = await searchParams;
  const before = typeof requested === 'string' && /^[1-9]\d{0,17}$/.test(requested) ? requested : '';
  const [official, workers] = await Promise.all([
    apiFetch<{ data: BluBlog[] }>('/api/web/blogs', { token: null, revalidate: 60 }).catch(() => null),
    apiFetch<WorkPostPage>(`/api/v1/posts?kind=article${before ? `&before=${before}` : ''}`, {
      token: null,
      cache: 'no-store',
    }).catch(() => null),
  ]);
  const blogs = official?.data || [];
  // A server without blogs ignores the filter and sends ordinary updates.
  const workerBlogs = (workers?.posts || []).filter((post) => post.kind === 'article');

  const initialTopic = JOURNAL_TOPICS.find(({ id }) => id === topic)?.id ?? '';

  // Written by members and approved by an administrator.
  const workerSection = (workerBlogs.length > 0 || before) && (
    <section id="worker-blogs" className={`scroll-mt-28 ${blogs.length ? 'mt-16 border-t border-blu-border pt-12' : ''}`}>
      <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-blu-ink">{tx('Blogs by skilled workers')}</h2>
      <p className="mt-2 text-sm text-blu-inkSecondary">{tx('Tips and stories from people who do the work.')}</p>
      <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {workerBlogs.map((post) => {
          const cover = resolveMediaUrl(post.media.find((m) => m.url)?.url);
          return (
            <Link key={post.id} href={`/updates/${post.id}`} className="group flex flex-col border-t border-blu-border pt-6">
              {cover && (
                <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl bg-blu-warm">
                  <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
                </div>
              )}
              <p className="text-xs font-semibold text-blu-inkMuted">
                {post.author.name} · {tx('{0} min read', [post.read_minutes || 1])}
              </p>
              <h3 className="mt-2 break-words font-display text-xl font-semibold leading-snug text-blu-ink transition group-hover:text-blu-electric">
                {post.title}
              </h3>
              <p className="mt-2.5 line-clamp-3 break-words text-sm leading-relaxed text-blu-inkSecondary">{post.body}</p>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap gap-5 text-sm font-semibold text-blu-electric">
        {before && (
          <Link href="/blog#worker-blogs" className="hover:underline">
            {tx('Newest blogs')}
          </Link>
        )}
        {workers?.next_before && workerBlogs.length > 0 && (
          <Link href={`/blog?before=${workers.next_before}#worker-blogs`} className="hover:underline">
            {tx('Older blogs')}
          </Link>
        )}
      </div>
    </section>
  );

  return (
    <div className="bg-white text-blu-ink">
      <header className="border-b border-blu-border bg-blu-warm py-7 lg:py-12">
        <div className="blu-container">
          <h1 className="font-display text-4xl font-semibold tracking-[-0.04em] text-blu-ink sm:text-6xl">{tx('Blu Journal')}</h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-blu-inkSecondary sm:text-lg">
            {tx('Home care guides, repair advice and tips for skilled workers in Sri Lanka.')}
          </p>
        </div>
      </header>

      <div className="blu-container py-6 lg:py-10">
        {blogs.length > 0 && <JournalExplorer items={blogs.map(toJournalItem)} initialTopic={initialTopic} />}
        {workerSection}
        {!blogs.length && !workerSection && (
          <div className="py-20 text-center text-sm text-blu-inkMuted">{tx('No stories published yet.')}</div>
        )}
      </div>
    </div>
  );
}
