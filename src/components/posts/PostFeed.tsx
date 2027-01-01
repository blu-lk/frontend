'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Newspaper } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { PostCard } from '@/components/posts/PostCard';
import type { WorkPost, WorkPostPage } from '@/types/pro';

export function PostFeed({
  endpoint,
  initial,
  showAuthor = true,
  manage = false,
  reloadKey = 0,
  emptyText,
  emptyLink,
  emptyExtra,
}: {
  endpoint: string;
  initial?: WorkPostPage;
  showAuthor?: boolean;
  manage?: boolean;
  reloadKey?: number;
  emptyText: string;
  emptyLink?: { href: string; label: string };
  emptyExtra?: React.ReactNode;
}) {
  const tx = useT();
  const [posts, setPosts] = useState<WorkPost[]>(initial?.posts ?? []);
  const [next, setNext] = useState<number | null>(initial?.next_before ?? null);
  const [loading, setLoading] = useState(!initial);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);

  const load = useCallback(
    async (before: number | null) => {
      const current = ++request.current;
      setLoading(true);
      setFailed(false);
      try {
        const page = await apiFetch<WorkPostPage>(before ? `${endpoint}${endpoint.includes('?') ? '&' : '?'}before=${before}` : endpoint);
        if (current !== request.current) return;
        setPosts((prev) => (before ? [...prev, ...page.posts] : page.posts));
        setNext(page.next_before);
      } catch {
        if (current === request.current) setFailed(true);
      } finally {
        if (current === request.current) setLoading(false);
      }
    },
    [endpoint]
  );

  // Always refresh in the browser: the server render is signed out, so it cannot include
  // connections-only posts or leave out people the viewer has blocked.
  useEffect(() => {
    load(null);
  }, [load, reloadKey]);

  return (
    <div className="space-y-5">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          showAuthor={showAuthor}
          onChanged={manage ? (p) => setPosts((all) => all.map((x) => (x.id === p.id ? p : x))) : undefined}
          onDeleted={manage ? (id) => setPosts((all) => all.filter((x) => x.id !== id)) : undefined}
        />
      ))}
      {!loading && !failed && posts.length === 0 && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-blu-border bg-white px-6 py-10 text-center">
            <Newspaper className="mx-auto h-8 w-8 text-blu-darkMuted" aria-hidden="true" />
            <p className="mt-3 text-base text-blu-inkSecondary">{emptyText}</p>
            {emptyLink && (
              <Link
                href={emptyLink.href}
                scroll={false}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-full border border-blu-borderStrong px-5 text-sm font-semibold text-blu-ink hover:border-blu-ink"
              >
                {emptyLink.label}
              </Link>
            )}
          </div>
          {emptyExtra}
        </div>
      )}
      {failed && (
        <p role="alert" className="text-center text-sm text-rose-700">
          {tx('Posts could not be loaded.')}{' '}
          <button type="button" onClick={() => load(null)} className="font-semibold underline">
            {tx('Try again')}
          </button>
        </p>
      )}
      {loading && posts.length === 0 && (
        <p className="py-6 text-center text-sm text-blu-inkMuted">{tx('Loading...')}</p>
      )}
      {next && !failed && (
        <div className="text-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => load(next)}
            className="rounded-full border border-blu-borderStrong bg-white px-6 py-2.5 text-sm font-semibold text-blu-ink hover:border-blu-ink disabled:opacity-60"
          >
            {loading ? tx('Loading...') : tx('Show more')}
          </button>
        </div>
      )}
    </div>
  );
}
