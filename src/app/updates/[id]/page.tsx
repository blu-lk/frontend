import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ApiError, apiFetch, resolveMediaUrl } from '@/lib/api';
import { readCurrentSession } from '@/lib/bff-session';
import { getT } from '@/lib/i18n-server';
import { PostPageView } from '@/components/posts/PostPageView';
import { WorkerDisclaimer } from '@/components/legal/WorkerDisclaimer';
import type { WorkPost } from '@/types/pro';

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

  return (
    <div className="bg-[#F7F6F2]">
      <div className="blu-container max-w-2xl py-8 sm:py-12">
        <Link href={post.kind === 'article' ? '/blog' : '/updates'} className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#525866] hover:text-[#111318]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {post.kind === 'article' ? tx('Blu Journal') : tx('All work updates')}
        </Link>
        <PostPageView post={post} />
        <WorkerDisclaimer className="mt-6" />
      </div>
    </div>
  );
}
