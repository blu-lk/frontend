import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ApiError, apiFetch, resolveMediaUrl } from '@/lib/api';
import { readCurrentSession } from '@/lib/bff-session';
import { getT } from '@/lib/i18n-server';
import { PostPageView } from '@/components/posts/PostPageView';
import { UpdatesRail } from '@/components/posts/UpdatesRail';
import { JsonLd } from '@/components/seo/JsonLd';
import type { WorkPost } from '@/types/pro';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

/** Read as the signed-in member, so connections-only posts open for the people allowed to see them. */
const loadPost = cache(async (id: string): Promise<WorkPost | null> => {
  if (!/^\d{1,18}$/.test(id)) return null;
  const session = await readCurrentSession();
  try {
    const res = await apiFetch<{ post: WorkPost }>(`/api/v1/posts/${id}`, {
      token: session?.token ?? null,
      cache: 'no-store',
    });
    return res.post;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const tx = await getT();
  const post = await loadPost(id);
  if (!post) return { title: tx('Post not found'), robots: { index: false } };

  const title = post.title || tx('Work by {0}', [post.author.name]);
  const description = (post.body || '').replace(/\s+/g, ' ').slice(0, 160) || undefined;
  const photo = resolveMediaUrl(post.media.find((m) => m.url)?.url);
  const open = post.visibility === 'public' && (!post.moderation_status || post.moderation_status === 'published');
  return {
    title,
    description,
    alternates: { canonical: `/updates/${post.id}` },
    robots: open ? undefined : { index: false },
    openGraph: {
      type: 'article',
      title,
      description,
      url: `/updates/${post.id}`,
      publishedTime: post.created_at,
      ...(photo ? { images: [photo] } : {}),
    },
    twitter: { card: photo ? 'summary_large_image' : 'summary', title, description },
  };
}

export default async function PostPage({ params }: Params) {
  const { id } = await params;
  const tx = await getT();
  const post = await loadPost(id);
  if (!post) notFound();

  const isPublicPost =
    post.visibility === 'public' && (!post.moderation_status || post.moderation_status === 'published');
  const photo = resolveMediaUrl(post.media.find((m) => m.url)?.url);
  const postJsonLd = isPublicPost
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': post.kind === 'article' ? 'Article' : 'SocialMediaPosting',
            headline: post.title || `Work update by ${post.author.name}`,
            articleBody: (post.body || '').slice(0, 500),
            ...(photo ? { image: photo } : {}),
            datePublished: post.created_at,
            author: {
              '@type': 'Person',
              name: post.author.name,
              ...(post.author.slug ? { url: `${SITE_URL}/in/${post.author.slug}` } : {}),
            },
            publisher: { '@id': `${SITE_URL}/#organization` },
            mainEntityOfPage: `${SITE_URL}/updates/${post.id}`,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
              {
                '@type': 'ListItem',
                position: 2,
                name: post.kind === 'article' ? 'BLU Journal' : 'Work Updates',
                item: `${SITE_URL}${post.kind === 'article' ? '/blog' : '/updates'}`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: post.title || `Work by ${post.author.name}`,
                item: `${SITE_URL}/updates/${post.id}`,
              },
            ],
          },
        ],
      }
    : null;

  return (
    <div className="bg-blu-warm">
      {postJsonLd && <JsonLd data={postJsonLd} />}
      <div className="blu-container grid max-w-6xl gap-8 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="mx-auto w-full min-w-0 max-w-[720px]">
        <Link href={post.kind === 'article' ? '/blog' : '/updates'} className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blu-inkSecondary hover:text-blu-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {post.kind === 'article' ? tx('Blu Journal') : tx('All work updates')}
        </Link>
        <PostPageView post={post} />
        </div>
        <UpdatesRail className="mx-auto w-full max-w-[720px] self-start lg:sticky lg:top-24" />
      </div>
    </div>
  );
}
