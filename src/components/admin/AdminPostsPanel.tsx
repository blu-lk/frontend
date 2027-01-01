'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { DeleteForever } from '@/components/admin/DeleteForever';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { AdminCommentsPanel } from '@/components/admin/AdminCommentsPanel';
import { PostComposer } from '@/components/posts/PostComposer';

interface AdminPostRow {
  id: number;
  title?: string | null;
  body?: string | null;
  visibility: string;
  moderation_status: string;
  moderation_note?: string | null;
  created_at: string;
  media: { id: number; url: string | null }[];
  author: { slug?: string | null; name?: string | null };
}

export function AdminPostsPanel({ note, onDone }: { note: string; onDone: () => void }) {
  const [posts, setPosts] = useState<AdminPostRow[] | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editVisibility, setEditVisibility] = useState('public');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ data: AdminPostRow[] }>('/api/v1/admin/posts');
      setPosts(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load posts.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startEdit(post: AdminPostRow) {
    setEditingId(post.id);
    setEditTitle(post.title || '');
    setEditBody(post.body || '');
    setEditVisibility(post.visibility || 'public');
  }

  async function saveEdit(id: number) {
    setBusyId(id);
    setError('');
    try {
      await apiFetch(`/api/v1/admin/posts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle.trim() || null,
          body: editBody.trim() || null,
          visibility: editVisibility,
        }),
      });
      setEditingId(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update this post.');
    } finally {
      setBusyId(null);
    }
  }

  async function moderate(id: number, action: 'hide' | 'restore') {
    setBusyId(id);
    setError('');
    try {
      await apiFetch(`/api/v1/admin/posts/${id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({
          action,
          reason:
            note.trim() ||
            (action === 'hide' ? 'Hidden by Blu moderation for a policy violation.' : 'Restored after review.'),
        }),
      });
      onDone();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update this post.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PostComposer asTeam onPosted={load} />
      <div className="rounded-2xl border border-blu-border bg-white p-6">
        <h2 className="font-display text-base font-bold text-blu-ink">Work Posts ({posts?.length ?? 0})</h2>
        <p className="mt-1 text-xs text-blu-inkMuted">
          Latest 100 posts. Reports with the type &ldquo;post&rdquo; refer to the post number shown here.
        </p>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-rose-700">{error}</p>}
        <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
          {posts === null && !error && <p className="py-6 text-blu-inkMuted">Loading...</p>}
          {posts?.length === 0 && <p className="py-6 text-blu-inkMuted">No posts yet.</p>}
          {posts?.map((post) => (
            <div key={post.id} className="flex items-start justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="font-bold text-blu-ink">
                  #{post.id} ·{' '}
                  {post.author.slug ? (
                    <Link href={`/in/${post.author.slug}`} target="_blank" className="hover:text-blu-electric">
                      {post.author.name}
                    </Link>
                  ) : (
                    post.author.name || 'Unknown author'
                  )}{' '}
                  · {post.visibility} ·{' '}
                  {post.moderation_status === 'pending'
                    ? 'waiting for review in Blu Journal / Blog'
                    : post.moderation_status === 'rejected'
                      ? 'changes requested'
                      : post.moderation_status}
                </p>
                {post.title && <p className="mt-1 font-semibold text-blu-ink">{post.title}</p>}
                {post.body && <p className="mt-1 line-clamp-6 whitespace-pre-line break-words text-blu-inkSecondary">{post.body}</p>}
                <Link href={`/updates/${post.id}`} target="_blank" className="mt-1 inline-block font-semibold text-blu-electric hover:underline">
                  Open post
                </Link>
                {post.moderation_note && <p className="mt-1 text-rose-700">{post.moderation_note}</p>}
                {post.media.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {post.media.map((m) => (
                      <a key={m.id} href={resolveMediaUrl(m.url) || '#'} target="_blank" rel="noreferrer">
                        <img src={resolveMediaUrl(m.url) || ''} alt={`Photo on post ${post.id}`} className="h-16 w-16 rounded-lg object-cover" />
                      </a>
                    ))}
                  </div>
                )}
                {editingId === post.id && (
                  <div className="mt-3 space-y-2 rounded-xl border border-blu-border bg-blu-warm p-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Title (optional)"
                      className="w-full rounded-lg border border-blu-borderStrong bg-white px-3 py-1.5 text-xs"
                    />
                    <textarea
                      rows={3}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      placeholder="Post body"
                      className="w-full rounded-lg border border-blu-borderStrong bg-white px-3 py-1.5 text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={editVisibility}
                        onChange={(e) => setEditVisibility(e.target.value)}
                        className="rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1 text-xs"
                      >
                        <option value="public">Public</option>
                        <option value="connections">Connections</option>
                        <option value="private">Private</option>
                      </select>
                      <button
                        type="button"
                        disabled={busyId === post.id}
                        onClick={() => saveEdit(post.id)}
                        className="rounded-full bg-blu-electric px-3.5 py-1 font-semibold text-white disabled:opacity-50"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-blu-borderStrong bg-white px-3 py-1 font-semibold text-blu-ink"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => (editingId === post.id ? setEditingId(null) : startEdit(post))}
                  className="rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                >
                  Edit
                </button>
                {['published', 'hidden'].includes(post.moderation_status) && (
                  <button
                    type="button"
                    disabled={busyId === post.id}
                    onClick={() => moderate(post.id, post.moderation_status === 'hidden' ? 'restore' : 'hide')}
                    className={`rounded-full px-3 py-1.5 font-semibold text-white disabled:opacity-50 ${
                      post.moderation_status === 'hidden' ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}
                  >
                    {post.moderation_status === 'hidden' ? 'Restore' : 'Hide'}
                  </button>
                )}
                <DeleteForever
                  path={`/api/v1/admin/posts/${post.id}`}
                  note={note}
                  onError={setError}
                  onDeleted={async () => {
                    onDone();
                    await load();
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <AdminCommentsPanel note={note} onDone={onDone} />
    </div>
  );
}
