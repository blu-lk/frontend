'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
}: {
  endpoint: string;
  initial?: WorkPostPage;
  showAuthor?: boolean;
  manage?: boolean;
  reloadKey?: number;
  emptyText: string;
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
    <div className="space-y-4">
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
        <p className="rounded-2xl border border-dashed border-[#D2D2D7] p-8 text-center text-sm text-[#6E6E73]">
          {emptyText}
        </p>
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
        <p className="py-6 text-center text-sm text-[#6E6E73]">{tx('Loading...')}</p>
      )}
      {next && !failed && (
        <div className="text-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => load(next)}
            className="rounded-full border border-[#D2D2D7] bg-white px-6 py-2.5 text-sm font-semibold text-[#111318] hover:border-[#111318] disabled:opacity-60"
          >
            {loading ? tx('Loading...') : tx('Show more')}
          </button>
        </div>
      )}
    </div>
  );
}
