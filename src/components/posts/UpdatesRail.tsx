import Link from 'next/link';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getT } from '@/lib/i18n-server';
import { PostAvatar } from '@/components/posts/PostAvatar';
import { WorkerDisclaimer } from '@/components/legal/WorkerDisclaimer';
import type { ProfessionalSummary, WorkPostPage } from '@/types/pro';

/** Workers and blogs to discover beside the posts. A part with nothing to show is left out. */
export async function UpdatesRail({ className = '' }: { className?: string }) {
  const tx = await getT();
  const [workers, blogs] = await Promise.all([
    apiFetch<{ data?: ProfessionalSummary[] }>('/api/v1/professionals', { token: null, cache: 'no-store' })
      .then((res) => (res.data || []).slice(0, 4))
      .catch(() => []),
    apiFetch<WorkPostPage>('/api/v1/posts?kind=article', { token: null, cache: 'no-store' })
      .then((res) => res.posts.filter((post) => post.kind === 'article').slice(0, 3))
      .catch(() => []),
  ]);
  const card = 'rounded-2xl border border-[#E5E7EB] bg-white p-5';
  const heading = 'font-display text-base font-bold text-[#111318]';
  const more = 'mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0055FF] hover:underline';

  return (
    <aside className={`space-y-5 ${className}`}>
      {workers.length > 0 && (
        <section className={card}>
          <h2 className={heading}>{tx('Find skilled workers')}</h2>
          <ul className="mt-4 space-y-4">
            {workers.map((worker) => (
              <li key={worker.id}>
                <Link href={`/in/${worker.slug}`} className="group flex items-center gap-3">
                  <PostAvatar name={worker.name} url={worker.avatar_url} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-sm font-bold text-[#111318] group-hover:text-[#0055FF]">
                      <span className="truncate">{worker.name}</span>
                      {worker.verification.identity_verified && (
                        <BadgeCheck role="img" aria-label={tx('Identity Verified')} className="h-4 w-4 shrink-0 text-[#0055FF]" />
                      )}
                    </span>
                    <span className="block truncate text-xs text-[#525866]">{worker.headline || worker.primary_category?.name}</span>
                    {worker.district && <span className="block truncate text-xs text-[#6E6E73]">{tx(worker.district)}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/professionals" className={more}>
            {tx('See all workers')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      )}
      {blogs.length > 0 && (
        <section className={card}>
          <h2 className={heading}>{tx('Newest blogs')}</h2>
          <ul className="mt-4 space-y-4">
            {blogs.map((blog) => (
              <li key={blog.id}>
                <Link href={`/updates/${blog.id}`} className="group block">
                  <span className="line-clamp-2 break-words text-sm font-bold leading-snug text-[#111318] group-hover:text-[#0055FF]">
                    {blog.title}
                  </span>
                  <span className="mt-1 block text-xs text-[#6E6E73]">
                    {blog.author.name} · {tx('{0} min read', [blog.read_minutes || 1])}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/blog" className={more}>
            {tx('Blu Journal')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      )}
      <WorkerDisclaimer />
    </aside>
  );
}
