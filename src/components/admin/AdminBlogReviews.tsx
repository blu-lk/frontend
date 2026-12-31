'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { DeleteForever } from '@/components/admin/DeleteForever';
import { ArticleBody } from '@/components/posts/ArticleBody';
import { apiFetch } from '@/lib/api';
import type { ArticleNode, PostPhoto } from '@/types/pro';

interface PendingBlog {
  id: number;
  title: string;
  content: ArticleNode;
  /** Ties an approval to the exact text shown here. */
  review_key: string;
  moderation_note?: string | null;
  created_at: string;
  media: PostPhoto[];
  author: { slug?: string | null; name?: string | null };
}

/** Blogs written by members. Nothing here is public until it is approved. */
export function AdminBlogReviews({ onReviewed }: { onReviewed: () => void }) {
  const [blogs, setBlogs] = useState<PendingBlog[] | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ data: PendingBlog[] }>('/api/v1/admin/posts?status=pending');
      // A server without blog reviews ignores the filter and sends every post.
      setBlogs(res.data.filter((blog) => blog.review_key));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load blogs.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="mb-6 rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">Blogs waiting for review ({blogs?.length ?? 0})</h2>
      <p className="mt-1 text-xs text-blu-inkMuted">
        Written by workers. Approved blogs go public in the Blu Journal, in Updates and on the worker&rsquo;s profile.
      </p>
      {error && <p role="alert" className="mt-3 text-xs font-semibold text-rose-700">{error}</p>}
      {done && <p role="status" className="mt-3 text-xs font-semibold text-emerald-700">{done}</p>}
      <div className="mt-4 divide-y divide-blu-iceSubtle">
        {blogs === null && !error && <p className="py-4 text-xs text-blu-inkMuted">Loading...</p>}
        {blogs?.length === 0 && <p className="py-4 text-xs text-blu-inkMuted">Nothing to review.</p>}
        {blogs?.map((blog) => (
          <BlogReview
            key={`${blog.id}-${blog.review_key}`}
            blog={blog}
            onError={setError}
            onDone={async (message) => {
              setDone(message);
              await load();
              onReviewed();
            }}
            onStale={load}
          />
        ))}
      </div>
    </section>
  );
}

function BlogReview({
  blog,
  onError,
  onDone,
  onStale,
}: {
  blog: PendingBlog;
  onError: (message: string) => void;
  onDone: (message: string) => Promise<void>;
  onStale: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);

  async function review(action: 'approve' | 'request_changes') {
    setBusy(true);
    onError('');
    try {
      await apiFetch(`/api/v1/admin/posts/${blog.id}/review`, {
        method: 'POST',
        body: JSON.stringify({ action, review_key: blog.review_key, reason: action === 'approve' ? null : feedback.trim() }),
      });
      await onDone(action === 'approve' ? `“${blog.title}” is now live.` : `Your feedback was sent for “${blog.title}”.`);
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Unable to review this blog.');
      await onStale();
      setBusy(false);
    }
  }

  return (
    <div className="py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-display text-lg font-bold text-blu-ink">{blog.title}</h3>
          <p className="mt-0.5 text-xs text-blu-inkMuted">
            By{' '}
            {blog.author.slug ? (
              <Link href={`/in/${blog.author.slug}`} target="_blank" className="font-semibold text-blu-electric hover:underline">
                {blog.author.name}
              </Link>
            ) : (
              blog.author.name || 'Unknown author'
            )}{' '}
            · {new Date(blog.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
          {blog.moderation_note && <p className="mt-1 text-xs text-amber-800">Earlier feedback: {blog.moderation_note}</p>}
        </div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-ink"
        >
          {open ? 'Close' : 'Read and review'}
        </button>
      </div>
      {open && (
        <div className="mt-4">
          <div className="max-w-2xl rounded-xl border border-blu-border p-5">
            <ArticleBody content={blog.content} photos={blog.media} photoAlt={`Photo from “${blog.title}”`} />
          </div>
          <textarea
            rows={2}
            maxLength={400}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            aria-label="What should change"
            placeholder="What should change? The worker will see this."
            className="blu-input mt-4 max-w-2xl text-sm"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <button type="button" disabled={busy} onClick={() => review('approve')} className="rounded-full bg-emerald-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
              Approve and publish
            </button>
            <button
              type="button"
              disabled={busy || feedback.trim().length < 3}
              onClick={() => review('request_changes')}
              className="rounded-full border border-blu-borderStrong px-4 py-2 font-semibold text-blu-ink disabled:opacity-50"
            >
              Ask for changes
            </button>
            <DeleteForever
              path={`/api/v1/admin/posts/${blog.id}`}
              note={feedback}
              onError={onError}
              onDeleted={() => onDone(`“${blog.title}” was deleted.`)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
