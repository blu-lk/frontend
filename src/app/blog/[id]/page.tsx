import Link from 'next/link';
import { getLocale, getT } from '@/lib/i18n-server';
import { formatDate } from '@/lib/translate';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Clock, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getBlogPhoto } from '@/lib/media';
import type { BluBlog } from '@/types/blu';
import { ShareBar } from '@/components/blog/ShareBar';
import { ReadingProgress } from '@/components/blog/ReadingProgress';
import { JsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

function readMinutes(html?: string | null): number {
  const words = (html || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 180));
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

  let blog: BluBlog | null = null;
  let allBlogs: BluBlog[] = [];

  try {
    const [detailRes, listRes] = await Promise.all([
      apiFetch<{ blog_detail?: BluBlog }>('/api/blog-detail', {
        method: 'POST',
        token: null,
        cache: 'no-store',
        body: JSON.stringify({ blog_id: Number(id) }),
      }),
      apiFetch<{ data?: BluBlog[] }>('/api/web/blogs', { token: null, cache: 'no-store' }),
    ]);
    blog = detailRes.blog_detail || null;
    allBlogs = (listRes.data || []).filter((b) => String(b.id) !== String(id)).slice(0, 3);
  } catch {
    blog = null;
  }

  if (!blog) notFound();

  const cover = getBlogPhoto(blog.id, blog.attchments);
  const mins = readMinutes(blog.description);
  const { processedHtml, toc } = buildHtmlWithToc(blog.description || '');
  const publishedDate = blog.created_at
    ? formatDate(blog.created_at, locale)
    : 'Blu Editorial';

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    author: { '@type': 'Organization', name: blog.author_name || 'Blu' },
    publisher: { '@type': 'Organization', name: 'Blu Innovations (Private) Limited' },
    datePublished: blog.created_at || new Date().toISOString(),
  };

  return (
    <article className="bg-white text-[#111318]">
      <ReadingProgress />
      <JsonLd data={articleJsonLd} />

      {/* Editorial Story Header on Warm White */}
      <div className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-12 lg:py-16">
        <div className="blu-container">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#525866] transition hover:text-[#111318]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />{' '}{tx('Blu Journal')}
          </Link>

          <header className="mt-7 max-w-4xl">
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
              <span className="text-[#0055FF]">{tx('Blu Field & Career Guide')}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />{' '}{tx('{0} min read', [mins])}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {tx(publishedDate)}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#111318] sm:text-5xl lg:text-[54px]">
              {blog.title}
            </h1>

            <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <img
                  src="/images/blu-logo.png"
                  alt={tx('Blu')}
                  className="h-9 w-9 rounded-full object-contain"
                />
                <div>
                  <div className="text-sm font-semibold text-[#111318]">
                    {blog.author_name || tx('Blu Editorial')}
                  </div>
                  <div className="text-xs text-[#6B7280]">{tx('Colombo, Sri Lanka')}</div>
                </div>
              </div>

              <ShareBar title={blog.title} path={`/blog/${blog.id}`} />
            </div>
          </header>
        </div>
      </div>

      {/* Full-Bleed Architectural Cover Image */}
      <div className="blu-container pt-10">
        <div className="aspect-[21/9] max-h-[540px] w-full overflow-hidden rounded-2xl bg-[#F7F6F2]">
          <img src={cover} alt={blog.title} className="h-full w-full object-cover" />
        </div>
      </div>

      {/* 12-Column Reading Grid: Comfortable 68ch Measure + TOC & Related Sidebar */}
      <div className="blu-container py-14 lg:py-18">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div
              className="max-w-[68ch] text-[17.5px] leading-[1.85] text-[#252830] space-y-6
                [&_h2]:mt-12 [&_h2]:scroll-mt-28 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-[-0.025em] [&_h2]:text-[#111318]
                [&_h3]:mt-8 [&_h3]:scroll-mt-28 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#111318]
                [&_p]:text-[#252830]
                [&_ul]:list-disc [&_ul]:space-y-2.5 [&_ul]:pl-6
                [&_ol]:list-decimal [&_ol]:space-y-2.5 [&_ol]:pl-6
                [&_blockquote]:my-8 [&_blockquote]:border-l-2 [&_blockquote]:border-[#0055FF] [&_blockquote]:pl-6 [&_blockquote]:font-serif [&_blockquote]:text-2xl [&_blockquote]:italic [&_blockquote]:leading-snug [&_blockquote]:text-[#111318]
                [&_a]:font-semibold [&_a]:text-[#0055FF] [&_a]:underline [&_a]:underline-offset-4"
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />

            {/* Blu Standard Editorial Note */}
            <div className="mt-12 max-w-[68ch] rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0055FF]" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#111318]">
                    {tx('Blu Professional Standards')}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#525866]">
                    {tx('When engaging a skilled technician or contractor, review verified identity and NVQ credentials on their public Blu profile and confirm written scope and material terms before work begins.')}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Share Strip */}
            <div className="mt-10 max-w-[68ch] border-t border-[#E5E7EB] pt-7">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                {tx('Share this story')}
              </div>
              <div className="mt-3">
                <ShareBar title={blog.title} path={`/blog/${blog.id}`} />
              </div>
            </div>
          </div>

          {/* Sticky Editorial Sidebar: Table of Contents + Book CTA + Related Stories */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {toc.length > 0 && (
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-6">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B7280]">
                    {tx('In This Story')}
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {toc.map((heading) => (
                      <li key={heading.id}>
                        <a
                          href={`#${heading.id}`}
                          className="block text-[#3A3F4B] transition hover:text-[#0055FF]"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-2xl border border-[#252830] bg-[#111318] p-6 text-white">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#93B5FF]">
                  {tx('Blu Professional Network')}
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold">
                  {tx('Discover skilled professionals across Sri Lanka')}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">
                  {tx('Explore verified trade portfolios, NVQ qualifications, and real project proof across electrical, HVAC, solar, plumbing, and automotive trades.')}
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  <Link href="/professionals" className="blu-btn-primary w-full !py-2.5 !text-xs">
                    {tx('Browse Professionals')}
                  </Link>
                  <Link
                    href="/tools"
                    className="inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                  >
                    {tx('Open Blu Trade Toolkit')}
                  </Link>
                </div>
              </div>

              {allBlogs.length > 0 && (
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B7280]">
                    {tx('Related Stories')}
                  </h2>
                  <div className="mt-4 divide-y divide-[#E5E7EB]">
                    {allBlogs.map((item) => (
                      <Link
                        key={item.id}
                        href={`/blog/${item.id}`}
                        className="group block py-4 first:pt-0 last:pb-0"
                      >
                        <div className="font-display text-sm font-semibold leading-snug text-[#111318] transition group-hover:text-[#0055FF]">
                          {item.title}
                        </div>
                        <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#6B7280] group-hover:text-[#0055FF]">
                          {tx('Read story')}{' '}<ArrowRight className="h-3 w-3" />
                        </div>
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
