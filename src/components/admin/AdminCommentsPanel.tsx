'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { DeleteForever } from '@/components/admin/DeleteForever';
import { apiFetch } from '@/lib/api';

interface AdminCommentRow {
  id: number;
  post_id: number;
  body: string;
  moderation_status: string;
  moderation_note?: string | null;
  author?: string | null;
}

export function AdminCommentsPanel({ note, onDone }: { note: string; onDone: () => void }) {
  const [comments, setComments] = useState<AdminCommentRow[] | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setComments((await apiFetch<{ data: AdminCommentRow[] }>('/api/v1/admin/comments')).data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load comments.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function moderate(comment: AdminCommentRow) {
    const action = comment.moderation_status === 'hidden' ? 'restore' : 'hide';
    setBusyId(comment.id);
    setError('');
    try {
      await apiFetch(`/api/v1/admin/comments/${comment.id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({
          action,
          reason: note.trim() || (action === 'hide' ? 'Hidden by Blu moderation for a policy violation.' : 'Restored after review.'),
        }),
      });
      onDone();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update this comment.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">Comments ({comments?.length ?? 0})</h2>
      <p className="mt-1 text-xs text-blu-inkMuted">
        Latest 100 comments. Reports with the type &ldquo;comment&rdquo; refer to the comment number shown here.
      </p>
      {error && <p role="alert" className="mt-3 text-xs font-semibold text-rose-700">{error}</p>}
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {comments === null && !error && <p className="py-6 text-blu-inkMuted">Loading...</p>}
        {comments?.length === 0 && <p className="py-6 text-blu-inkMuted">No comments yet.</p>}
        {comments?.map((comment) => (
          <div key={comment.id} className="flex items-start justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className="font-bold text-blu-ink">
                #{comment.id} · {comment.author || 'Unknown author'} · on{' '}
                <Link href={`/updates/${comment.post_id}#comment-${comment.id}`} target="_blank" className="hover:text-blu-electric">
                  post #{comment.post_id}
                </Link>{' '}
                · {comment.moderation_status}
              </p>
              <p className="mt-1 whitespace-pre-line break-words text-blu-inkSecondary">{comment.body}</p>
              {comment.moderation_note && <p className="mt-1 text-rose-700">{comment.moderation_note}</p>}
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
              <button
                type="button"
                disabled={busyId === comment.id}
                onClick={() => moderate(comment)}
                className={`rounded-full px-3 py-1.5 font-semibold text-white disabled:opacity-50 ${
                  comment.moderation_status === 'hidden' ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                {comment.moderation_status === 'hidden' ? 'Restore' : 'Hide'}
              </button>
              <DeleteForever
                path={`/api/v1/admin/comments/${comment.id}`}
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
  );
}
