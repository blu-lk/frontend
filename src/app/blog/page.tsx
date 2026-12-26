import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight, Clock } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { getBlogPhoto } from '@/lib/media';
import type { BluBlog } from '@/types/blu';
import type { WorkPostPage } from '@/types/pro';

export const metadata: Metadata = {
  title: 'Blu Journal',
  description:
    'Field guides, NVQ career playbooks, technical standards, and craftsmanship stories for Sri Lanka skilled professionals.',
  alternates: { canonical: '/blog' },
};

export const dynamic = 'force-dynamic';

function stripHtml(html?: string | null): string {
  return (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function readMinutes(html?: string | null): number {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 180));
}

export default async function BlogListPage({ searchParams }: { searchParams: Promise<{ before?: string | string[] }> }) {
  const tx = await getT();
  const requested = (await searchParams).before;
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

  const featured = blogs[0] ?? null;
  const secondary = blogs.slice(1, 3);
  const archive = blogs.slice(3);

  // Written by members and approved by an administrator.
  const workerSection = (workerBlogs.length > 0 || before) && (
    <section id="worker-blogs" className={`scroll-mt-28 ${featured ? 'mt-16 border-b border-[#E5E7EB] pb-16' : ''}`}>
      <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#111318]">{tx('Blogs by skilled workers')}</h2>
      <p className="mt-2 text-sm text-[#525866]">{tx('Tips and stories from people who do the work.')}</p>
      <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {workerBlogs.map((post) => {
          const cover = resolveMediaUrl(post.media.find((m) => m.url)?.url);
          return (
            <Link key={post.id} href={`/updates/${post.id}`} className="group flex flex-col border-t border-[#E5E7EB] pt-6">
              {cover && (
                <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F7F6F2]">
                  <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
                </div>
              )}
              <p className="text-xs font-semibold text-[#6B7280]">
                {post.author.name} · {tx('{0} min read', [post.read_minutes || 1])}
              </p>
              <h3 className="mt-2 break-words font-display text-xl font-semibold leading-snug text-[#111318] transition group-hover:text-[#0055FF]">
                {post.title}
              </h3>
              <p className="mt-2.5 line-clamp-3 break-words text-sm leading-relaxed text-[#525866]">{post.body}</p>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap gap-5 text-sm font-semibold text-[#0055FF]">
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
    <div className="bg-white text-[#111318]">
      {/* Kinfolk / Cereal Magazine Masthead */}
      <header className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-14 lg:py-20">
        <div className="blu-container">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6B7280]">
            <span>{tx('Blu Publication · Colombo, Sri Lanka')}</span>
            <span>{tx('Skilled Trades · Engineering · Craftsmanship')}</span>
          </div>

          <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-display text-5xl font-semibold tracking-[-0.045em] text-[#111318] sm:text-7xl">
                {tx('Blu Journal')}
              </h1>
              <p className="mt-2 font-serif text-2xl italic text-[#525866] sm:text-3xl">
                {tx("Field guides and career insights for Sri Lanka's skilled workforce.")}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#525866] lg:col-span-5">
              {tx('Practical commissioning guides, NVQ credential pathways, BS 7671 electrical & HVAC insights, and portfolio playbooks for skilled technicians and engineering employers.')}
            </p>
          </div>
        </div>
      </header>

      <div className="blu-container py-14 lg:py-20">
        {!featured ? (
          workerSection || <div className="py-20 text-center text-sm text-[#6B7280]">{tx('No stories published yet.')}</div>
        ) : (
          <>
            {/* Cover Story */}
            <section className="border-b border-[#E5E7EB] pb-16">
              <Link
                href={`/blog/${featured.id}`}
                className="group grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F7F6F2] lg:col-span-7">
                  <img
                    src={getBlogPhoto(featured.id, featured.attchments)}
                    alt={featured.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="lg:col-span-5">
                  <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
                    <span>{tx('Cover Story')}</span>
                    <span className="text-[#9CA3AF]">·</span>
                    <span className="inline-flex items-center gap-1 text-[#6B7280]">
                      <Clock className="h-3.5 w-3.5" />
                      {tx('{0} min read', [featured.reading_minutes || readMinutes(featured.description)])}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#111318] transition group-hover:text-[#0055FF] sm:text-4xl">
                    {featured.title}
                  </h2>

                  <p className="mt-4 line-clamp-5 text-[15.5px] leading-relaxed text-[#525866]">
                    {stripHtml(featured.description) ||
                      featured.excerpt ||
                      tx('Practical maintenance guidance and verified cost insights across Sri Lanka.')}
                  </p>

                  <div className="mt-8 flex items-center justify-between border-t border-[#E5E7EB] pt-5 text-xs">
                    <span className="font-semibold text-[#111318]">
                      {tx('By {0}', [featured.author_name || tx('Blu Editorial')])}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0055FF]">
                      {tx('Read story')}{' '}<ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </section>

            {/* Asymmetric Two-Column Feature Row */}
            {secondary.length > 0 && (
              <section className="mt-16 grid gap-10 border-b border-[#E5E7EB] pb-16 lg:grid-cols-12">
                {secondary.map((blog, idx) => {
                  const excerpt = stripHtml(blog.description) || blog.excerpt || '';
                  return (
                    <Link
                      key={blog.id}
                      href={`/blog/${blog.id}`}
                      className={`group flex flex-col ${
                        idx === 0 ? 'lg:col-span-7' : 'lg:col-span-5'
                      }`}
                    >
                      <div
                        className={`w-full overflow-hidden rounded-2xl bg-[#F7F6F2] ${
                          idx === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'
                        }`}
                      >
                        <img
                          src={getBlogPhoto(blog.id, blog.attchments)}
                          alt={blog.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="mt-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
                        <span>{tx('{0} min read', [blog.reading_minutes || readMinutes(blog.description)])}</span>
                        <span>·</span>
                        <span>{blog.author_name || tx('Blu Editorial')}</span>
                      </div>
                      <h3 className="mt-2.5 font-display text-2xl font-semibold leading-snug text-[#111318] transition group-hover:text-[#0055FF]">
                        {blog.title}
                      </h3>
                      {excerpt && (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#525866]">
                          {excerpt}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </section>
            )}

            {workerSection}

            {/* Structured Editorial Archive */}
            {archive.length > 0 && (
              <section className="mt-16">
                <div className="mb-8 flex items-center justify-between">
                  <p className="blu-eyebrow">{tx('Editorial Archive')}</p>
                  <span className="text-xs text-[#6B7280] tabular-nums">
                    {tx('{0} more stories', [archive.length])}
                  </span>
                </div>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {archive.map((blog) => {
                    const excerpt = stripHtml(blog.description) || blog.excerpt || '';
                    return (
                      <Link
                        key={blog.id}
                        href={`/blog/${blog.id}`}
                        className="group flex flex-col border-t border-[#E5E7EB] pt-6"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F7F6F2]">
                          <img
                            src={getBlogPhoto(blog.id, blog.attchments)}
                            alt={blog.title}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                          />
                        </div>
                        <div className="mt-4 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                          <span>{tx('{0} min read', [blog.reading_minutes || readMinutes(blog.description)])}</span>
                          <ArrowUpRight className="h-4 w-4 text-[#9CA3AF] transition group-hover:text-[#0055FF]" />
                        </div>
                        <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-[#111318] transition group-hover:text-[#0055FF]">
                          {blog.title}
                        </h3>
                        {excerpt && (
                          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#525866]">
                            {excerpt}
                          </p>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
