import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocale, getT } from '@/lib/i18n-server';
import { formatDate } from '@/lib/translate';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, ChevronDown, Clock, Lightbulb, ShieldCheck } from 'lucide-react';
import { apiFetch, orMissing } from '@/lib/api';
import { authorOf, journalPhoto, previewOf, readMinutes, splitQuickAnswer, topicInfo, topicOf } from '@/lib/journal';
import type { BluBlog } from '@/types/blu';
import { ShareBar } from '@/components/blog/ShareBar';
import { ReadingProgress } from '@/components/blog/ReadingProgress';
import { JsonLd } from '@/components/seo/JsonLd';
import { BluMarkSvg } from '@/components/brand/BluLogo';

export const dynamic = 'force-dynamic';

const getBlog = cache(async (id: string): Promise<BluBlog | null> => {
  if (!/^[1-9]\d{0,17}$/.test(id)) return null;
  try {
    const response = await orMissing(
      apiFetch<{ blog_detail?: BluBlog }>('/api/blog-detail', {
        method: 'POST',
        token: null,
        cache: 'no-store',
        body: JSON.stringify({ blog_id: Number(id) }),
      })
    );
    return response?.blog_detail || null;
  } catch (error) {
    // The stored article list holds the full text, so a busy API need not hide the article.
    const stored = (await getBlogs())?.find((blog) => String(blog.id) === id);
    if (stored) return stored;
    throw error;
  }
});

const getBlogs = cache(async (): Promise<BluBlog[] | null> => {
  const response = await apiFetch<{ data?: BluBlog[] }>('/api/web/blogs', { token: null, revalidate: 60 }).catch(() => null);
  return response?.data || null;
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const blog = await getBlog((await params).id);
  if (!blog) return { title: 'Blu Journal' };
  const preview = previewOf(blog);
  const description = preview.length > 160 ? `${preview.slice(0, 157).trimEnd()}…` : preview;
  const images = [journalPhoto(blog).src];
  return {
    title: blog.title,
    description,
    alternates: { canonical: `/blog/${blog.id}` },
    openGraph: { type: 'article', title: blog.title, description, url: `/blog/${blog.id}`, images },
    twitter: { card: 'summary_large_image', title: blog.title, description, images },
  };
}

function buildHtmlWithToc(html: string): {
  processedHtml: string;
  toc: { id: string; text: string }[];
} {
  const toc: { id: string; text: string }[] = [];
  let idx = 0;
  const processedHtml = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, level: string, attrs: string, inner: string) => {
      const plain = inner.replace(/<[^>]+>/g, '').trim();
      if (!plain) return _match;
      const slug = `section-${++idx}-${plain
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40)}`;
      toc.push({ id: slug, text: plain });
      return `<h${level}${attrs} id="${slug}">${inner}</h${level}>`;
    }
  );
  return { processedHtml, toc };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const tx = await getT();
  const locale = await getLocale();
  const { id } = await params;

  const topicId = topicOf((await getBlog(id))?.title || '');
  const topic = topicInfo(topicId);
  const [blog, list, workers] = await Promise.all([
    getBlog(id),
    getBlogs(),
    topic.trade
      ? apiFetch<{ meta?: { total?: number } }>(`/api/v1/professionals?category=${topic.trade}`, {
          token: null,
          revalidate: 300,
        }).catch(() => null)
      : null,
  ]);

  if (!blog) notFound();

  const others = (list || []).filter((item) => String(item.id) !== String(id));
  // Same topic first, then home care, then the newest.
  const related = [
    ...others.filter((item) => topicOf(item.title) === topicId),
    ...others.filter((item) => topicOf(item.title) !== topicId && topicOf(item.title) === 'home'),
    ...others.filter((item) => topicOf(item.title) !== topicId && topicOf(item.title) !== 'home'),
  ].slice(0, 3);
  // Never send a reader to an empty trade page.
  const tradeHref = topic.trade && workers?.meta?.total ? `/professionals/${topic.trade}` : null;

  const cover = journalPhoto(blog);
  const mins = readMinutes(blog);
  const author = authorOf(blog);
  const { answer, body } = splitQuickAnswer(blog.description || '');
  const { processedHtml, toc } = buildHtmlWithToc(body);
  const publishedDate = blog.created_at
    ? formatDate(blog.created_at, locale)
    : 'Blu Editorial';

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blu Journal', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: blog.title, item: `${siteUrl}/blog/${blog.id}` },
    ],
  };
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${siteUrl}/blog/${blog.id}` },
    isPartOf: { '@id': `${siteUrl}/#website` },
    inLanguage: locale === 'si' ? 'si-LK' : locale === 'ta' ? 'ta-LK' : 'en-LK',
    articleSection: topic.label,
    description: previewOf(blog),
    headline: blog.title,
    image: new URL(cover.src, siteUrl).href,
    author: { '@type': 'Organization', name: author || 'BLU Editorial', url: siteUrl },
    publisher: {
      '@id': `${siteUrl}/#organization`,
      '@type': 'Organization',
      name: 'Blu Innovations (Private) Limited',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/images/icon-512.png`,
        width: 512,
        height: 512,
      },
    },
    datePublished: blog.created_at || new Date().toISOString(),
    dateModified: blog.created_at || new Date().toISOString(),
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '.blu-quick-answer'],
    },
  };

  return (
    <article className="bg-blu-warm pb-20 text-blu-ink">
      <ReadingProgress />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      {/* Deep Navy Architectural Story Header */}
      <div className="border-b border-white/[0.08] bg-blu-charcoal py-10 text-white lg:py-16">
        <div className="blu-container">
          <Link
            href="/blog"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-blu-sky transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />{' '}{tx('Back to BLU Journal')}
          </Link>

          <header className="mt-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-blu-darkSecondary">
              <Link
                href={`/blog?topic=${topic.id}`}
                className="rounded-full border border-blu-sky/30 bg-blu-electric/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blu-sky transition-colors hover:bg-blu-electric/35 hover:text-white"
              >
                {tx(topic.label)}
              </Link>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-blu-sky" />{' '}{tx('{0} min read', [mins])}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-blu-sky" /> {tx(publishedDate)}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-[52px]">
              {blog.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 sm:mt-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-blu-charcoal3">
                  <BluMarkSvg theme="dark" className="h-5 w-auto" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    {author || tx('Blu Editorial')}
                  </div>
                  <div className="text-xs text-blu-darkSecondary">{tx('Colombo, Sri Lanka')}</div>
                </div>
              </div>

              <ShareBar title={blog.title} path={`/blog/${blog.id}`} dark />
            </div>
          </header>
        </div>
      </div>

      {/* Full-Bleed Architectural Cover Image */}
      <div className="blu-container pt-8 lg:pt-10">
        <div className="aspect-[16/9] max-h-[460px] sm:aspect-[21/9] w-full overflow-hidden rounded-panel border border-blu-border bg-blu-charcoal shadow-sm">
          <img src={cover.src} alt="" className="h-full w-full object-cover" />
        </div>
      </div>

      {/* 12-Column Reading Grid: Elevated White Story Sheet + Sticky Architectural Sidebar */}
      <div className="blu-container pt-8 lg:pt-10">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <div className="rounded-panel border border-blu-border bg-white p-6 shadow-sm sm:p-10">
            {answer && (
              <div className="blu-quick-answer mb-8 max-w-[680px] rounded-2xl border border-blu-borderStrong bg-blu-ice p-5 sm:p-6">
                <p className="flex items-center gap-2 text-sm font-semibold text-blu-electric">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  {tx('Quick answer')}
                </p>
                <p className="mt-2 text-[17px] leading-[1.7] text-blu-ink">{answer}</p>
              </div>
            )}

            {toc.length > 1 && (
              <details className="group mb-8 rounded-2xl border border-blu-border bg-blu-warm lg:hidden">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-5 text-sm font-semibold text-blu-ink [&::-webkit-details-marker]:hidden">
                  {tx('In This Story')}
                  <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="px-5 pb-4 text-[15px]">
                  {toc.map((heading) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`} className="block py-2 text-blu-inkSecondary hover:text-blu-electric">
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <div
              className="max-w-[680px] break-words text-[16.5px] leading-[1.82] text-blu-charcoal3 space-y-6 sm:text-[17.5px] sm:leading-[1.85]
                [&_h2]:!mt-11 [&_h2]:scroll-mt-28 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-[-0.025em] [&_h2]:text-blu-ink
                [&_h3]:!mt-8 [&_h3]:scroll-mt-28 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-blu-ink
                [&_p]:text-blu-charcoal3
                [&_ul]:list-disc [&_ul]:space-y-2.5 [&_ul]:pl-6
                [&_ol]:list-decimal [&_ol]:space-y-2.5 [&_ol]:pl-6
                [&_blockquote]:my-8 [&_blockquote]:border-l-2 [&_blockquote]:border-blu-electric [&_blockquote]:bg-blu-ice/50 [&_blockquote]:py-3 [&_blockquote]:pl-5 [&_blockquote]:pr-4 [&_blockquote]:rounded-r-xl [&_blockquote]:text-base [&_blockquote]:font-medium [&_blockquote]:leading-relaxed [&_blockquote]:text-blu-ink
                [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:rounded-xl [&_table]:border [&_table]:border-blu-border [&_table]:text-sm
                [&_thead]:bg-blu-ice
                [&_th]:whitespace-nowrap [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-xs [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-blu-ink
                [&_td]:border-t [&_td]:border-blu-border [&_td]:px-3.5 [&_td]:py-2.5 [&_td]:align-top [&_td]:text-blu-inkSecondary
                [&_a]:font-semibold [&_a]:text-blu-electric [&_a]:underline [&_a]:underline-offset-4"
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />

            {/* The next step for this reader */}
            <div className="mt-12 max-w-[680px] rounded-2xl bg-blu-charcoal p-6 text-white sm:p-8">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">
                {tx(topicId === 'workers' ? 'Do you work in a skilled trade?' : 'Need someone for this job?')}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-blu-darkSecondary">
                {tx(
                  topicId === 'workers'
                    ? 'Create a free Blu profile and show customers and employers your work.'
                    : 'Compare skilled workers on Blu, see their work and contact them directly.'
                )}
              </p>
              <Link
                href={topicId === 'workers' ? '/sign-up' : tradeHref || '/professionals'}
                className="blu-btn-primary mt-5 w-full sm:w-auto"
              >
                {tx(topicId === 'workers' ? 'Create Free Profile' : tradeHref ? topic.find : 'Browse Professionals')}
              </Link>
            </div>

            {/* Blu Standard Editorial Note */}
            <div className="mt-6 max-w-[680px] rounded-2xl border border-blu-border bg-blu-warm p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blu-electric" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-blu-ink">
                    {tx('Blu Professional Standards')}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-blu-inkSecondary">
                    {tx('When engaging a skilled technician or contractor, review verified identity and NVQ credentials on their public Blu profile and confirm written scope and material terms before work begins.')}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Share Strip */}
            <div className="mt-10 max-w-[680px] border-t border-blu-border pt-7">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-blu-inkMuted">
                {tx('Share this story')}
              </div>
              <div className="mt-3">
                <ShareBar title={blog.title} path={`/blog/${blog.id}`} />
              </div>
            </div>
            </div>
          </div>

          {/* Sticky Editorial Sidebar: Table of Contents + Related Stories */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {toc.length > 1 && (
                <div className="hidden rounded-2xl border border-blu-border bg-white p-6 shadow-sm lg:block">
                  <div className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-blu-electric">
                    {tx('In This Story')}
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {toc.map((heading) => (
                      <li key={heading.id}>
                        <a
                          href={`#${heading.id}`}
                          className="block text-blu-inkSecondary transition-colors hover:text-blu-electric"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {related.length > 0 && (
                <div className="rounded-2xl border border-blu-border bg-white p-6 shadow-sm">
                  <h2 className="font-display text-lg font-bold text-blu-ink">{tx('Related Stories')}</h2>
                  <div className="mt-2 divide-y divide-blu-border">
                    {related.map((item) => (
                      <Link key={item.id} href={`/blog/${item.id}`} className="group flex items-center gap-4 py-4 last:pb-0">
                        <img
                          src={journalPhoto(item).small}
                          alt=""
                          loading="lazy"
                          className="h-[72px] w-[72px] shrink-0 rounded-xl bg-blu-warm object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block font-display text-[15px] font-semibold leading-snug text-blu-ink transition-colors group-hover:text-blu-electric">
                            {item.title}
                          </span>
                          <span className="mt-1 block text-[13px] text-blu-inkMuted">
                            {tx('{0} min read', [readMinutes(item)])}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
