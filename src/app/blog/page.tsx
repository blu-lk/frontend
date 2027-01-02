import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { JOURNAL_TOPICS, toJournalItem } from '@/lib/journal';
import { JournalExplorer } from '@/components/blog/JournalExplorer';
import { JsonLd } from '@/components/seo/JsonLd';
import { WorkerBlogsDemoPreviewSection } from '@/components/showcase/SectionDemoPreviews';
import type { BluBlog } from '@/types/blu';
import type { WorkPostPage } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'BLU Journal | Sri Lanka Skilled Trade & Home Care Guides',
  description:
    'Practical home maintenance checklists, electrical and AC safety guides, and career advice for skilled tradespeople and homeowners in Sri Lanka.',
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/blog`,
    title: 'BLU Journal | Sri Lanka Skilled Trade & Home Care Guides',
    description:
      'Practical home maintenance checklists, electrical and AC safety guides, and career advice for skilled tradespeople and homeowners in Sri Lanka.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BLU Journal | Sri Lanka Trade & Home Care Guides',
    description:
      'Home care checklists, repair advice, and practical guides for Sri Lankan skilled workers.',
  },
};

export const dynamic = 'force-dynamic';

export default async function BlogListPage({
  searchParams,
}: {
  searchParams: Promise<{ before?: string | string[]; topic?: string | string[] }>;
}) {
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
    <section
      id="worker-blogs"
      className={`scroll-mt-28 ${blogs.length ? 'mt-14 border-t border-blu-border pt-12' : ''}`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="blu-eyebrow blu-peak-rule">{tx('Community Field Guides')}</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
            {tx('Blogs by Skilled Workers')}
          </h2>
          <p className="mt-1.5 text-sm text-blu-inkSecondary">
            {tx('Practical tips, checklists, and site lessons written by Sri Lankan tradespeople.')}
          </p>
        </div>
        <Link
          href="/dashboard?tab=posts"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blu-charcoal px-5 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('Write a Field Blog')}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {workerBlogs.map((post) => {
          const cover = resolveMediaUrl(post.media.find((m) => m.url)?.url);
          return (
            <Link
              key={post.id}
              href={`/updates/${post.id}`}
              className="blu-hover-lift group flex flex-col justify-between overflow-hidden rounded-2xl border border-blu-border bg-white shadow-sm transition-[border-color,box-shadow] duration-150 hover:border-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
            >
              <div>
                {cover && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-blu-charcoal">
                    <img
                      src={cover}
                      alt=""
                      width={640}
                      height={400}
                      loading="lazy"
                      className="blu-img-zoom h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 sm:p-6">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-inkMuted">
                    <span className="text-blu-electric">{post.author.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {tx('{0} min read', [post.read_minutes || 1])}
                    </span>
                  </p>
                  <h3 className="mt-2 break-words font-display text-lg font-bold leading-snug text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 break-words text-sm leading-relaxed text-blu-inkSecondary">
                    {post.body}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-blu-border/70 px-5 py-3.5 text-xs font-semibold text-blu-electric sm:px-6">
                <span>{tx('Read article')}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
        {before && (
          <Link
            href="/blog#worker-blogs"
            className="inline-flex items-center rounded-full border border-blu-borderStrong bg-white px-5 py-2.5 text-blu-ink transition-[border-color,color,transform] duration-150 hover:border-blu-electric hover:text-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            {tx('Newest blogs')}
          </Link>
        )}
        {workers?.next_before && workerBlogs.length > 0 && (
          <Link
            href={`/blog?before=${workers.next_before}#worker-blogs`}
            className="inline-flex items-center rounded-full border border-blu-borderStrong bg-white px-5 py-2.5 text-blu-ink transition-[border-color,color,transform] duration-150 hover:border-blu-electric hover:text-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            {tx('Older blogs')}
          </Link>
        )}
      </div>
    </section>
  );

  const blogHubJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}/blog#blog`,
        name: 'BLU Journal',
        url: `${SITE_URL}/blog`,
        description: 'Home care guides, repair advice and tips for skilled workers in Sri Lanka.',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      ...(blogs.length > 0
        ? [
            {
              '@type': 'ItemList',
              numberOfItems: blogs.length,
              itemListElement: blogs.slice(0, 20).map((b, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: b.title,
                url: `${SITE_URL}/blog/${b.id}`,
              })),
            },
          ]
        : []),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'BLU Journal', item: `${SITE_URL}/blog` },
        ],
      },
    ],
  };

  return (
    <div className="bg-blu-warm pb-20 text-blu-ink">
      <JsonLd data={blogHubJsonLd} />

      {/* Deep Navy Architectural Blueprint Header */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-blu-charcoal py-14 text-white lg:py-20">
        <div className="blu-container relative">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blu-sky">
                <BookOpen className="h-4 w-4 text-blu-sky" aria-hidden="true" />
                {tx('BLU Journal · Sri Lanka Skilled Trade & Home Care Guides')}
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-5xl">
                {tx('Field Guides, Safety Checklists & Trade Insights.')}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-blu-darkSecondary sm:text-lg">
                {tx('Practical home maintenance checklists, electrical and AC safety guides, and career advice written for skilled tradespeople and homeowners across Sri Lanka.')}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard?tab=posts"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2 focus-visible:ring-offset-blu-charcoal"
              >
                {tx('Write a Field Blog')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/professionals"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-white/25 bg-blu-charcoal3 px-6 py-3 text-sm font-semibold text-white transition-[border-color,background-color,transform] duration-150 hover:border-white/50 hover:bg-white/10 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2 focus-visible:ring-offset-blu-charcoal"
              >
                {tx('Explore Skilled Pros')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8 lg:pt-10">
        {blogs.length > 0 && (
          <JournalExplorer items={blogs.map(toJournalItem)} initialTopic={initialTopic} />
        )}
        {workerSection || (blogs.length > 0 && !before ? <WorkerBlogsDemoPreviewSection /> : null)}
        {!blogs.length && !workerSection && <WorkerBlogsDemoPreviewSection isEditorialFallback />}
      </div>
    </div>
  );
}
