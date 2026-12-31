'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/translate';
import { PostAvatar } from '@/components/posts/PostAvatar';
import { PostText } from '@/components/posts/PostText';
import type { PostAuthor, PostComment, PostCommentPage } from '@/types/pro';

export function PostComments({ postId, onCount }: { postId: number; onCount: (change: number) => void }) {
  const { tx } = useLocale();
  const { authenticated, loading: authLoading } = useAuth();
  const [comments, setComments] = useState<PostComment[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [me, setMe] = useState<PostAuthor | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [replyTo, setReplyTo] = useState<PostComment | null>(null);

  const load = useCallback(
    async (after: number | null) => {
      setLoading(true);
      setFailed(false);
      try {
        const page = await apiFetch<PostCommentPage>(
          `/api/v1/posts/${postId}/comments${after ? `?after=${after}` : ''}`
        );
        // A comment just written may already be on screen.
        setComments((all) => (after ? [...all.filter((c) => c.id <= after), ...page.comments] : page.comments));
        setNext(page.next_after);
        setMe(page.commenting_as);
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    },
    [postId]
  );

  useEffect(() => {
    load(null);
  }, [load]);

  // Notifications link straight to one comment, which may be on a later page.
  const target = useRef<string | null>(null);
  useEffect(() => {
    if (target.current === null) target.current = window.location.hash.startsWith('#comment-') ? window.location.hash.slice(1) : '';
    if (loading || !target.current) return;
    const found = document.getElementById(target.current);
    if (found) {
      found.scrollIntoView({ block: 'center' });
      target.current = '';
    } else if (next) {
      load(next);
    }
  }, [comments, loading, next, load]);

  function added(comment: PostComment) {
    setComments((all) =>
      comment.parent_id
        ? all.map((c) => (c.id === comment.parent_id ? { ...c, replies: [...(c.replies || []), comment] } : c))
        : [...all, comment]
    );
    setReplyTo(null);
    onCount(1);
  }

  function removed(comment: PostComment) {
    setComments((all) =>
      all
        .filter((c) => c.id !== comment.id)
        .map((c) => ({ ...c, replies: (c.replies || []).filter((r) => r.id !== comment.id) }))
    );
    onCount(-1 - (comment.replies?.length || 0));
  }

  function changed(comment: PostComment) {
    const swap = (c: PostComment) => (c.id === comment.id ? { ...c, ...comment, replies: c.replies } : c);
    setComments((all) => all.map((c) => ({ ...swap(c), replies: (c.replies || []).map(swap) })));
  }

  return (
    <section aria-label={tx('Comments')} className="mt-2 space-y-4 border-t border-blu-iceSubtle pt-4">
      {comments.map((comment) => (
        <div key={comment.id}>
          <CommentRow comment={comment} canReply={Boolean(me)} onReply={() => setReplyTo(comment)} onRemoved={removed} onChanged={changed} />
          {(comment.replies || []).length > 0 && (
            <div className="ml-10 mt-3 space-y-3 border-l-2 border-blu-iceSubtle pl-3">
              {comment.replies!.map((reply) => (
                <CommentRow key={reply.id} comment={reply} canReply={Boolean(me)} onReply={() => setReplyTo(reply)} onRemoved={removed} onChanged={changed} />
              ))}
            </div>
          )}
          {me && replyTo && (replyTo.id === comment.id || replyTo.parent_id === comment.id) && (
            <div className="ml-10 mt-3">
              <CommentForm key={replyTo.id} postId={postId} me={me} replyTo={replyTo} onAdded={added} onCancel={() => setReplyTo(null)} />
            </div>
          )}
        </div>
      ))}

      {loading && <p className="text-sm text-blu-inkMuted">{tx('Loading...')}</p>}
      {failed && (
        <p role="alert" className="text-sm text-rose-700">
          {tx('Comments could not be loaded.')}{' '}
          <button type="button" onClick={() => load(next)} className="font-semibold underline">
            {tx('Try again')}
          </button>
        </p>
      )}
      {!loading && !failed && comments.length === 0 && (
        <p className="text-sm text-blu-inkMuted">{tx('No comments yet. Be the first to say something.')}</p>
      )}
      {next && !loading && !failed && (
        <button type="button" onClick={() => load(next)} className="text-sm font-semibold text-blu-electric hover:underline">
          {tx('Show more comments')}
        </button>
      )}

      {me ? (
        !replyTo && <CommentForm postId={postId} me={me} onAdded={added} />
      ) : (
        !authLoading &&
        !authenticated && (
          <Link
            href={`/sign-in?next=/updates/${postId}`}
            className="inline-flex rounded-full border border-blu-borderStrong px-4 py-2 text-sm font-semibold text-blu-ink hover:border-blu-ink"
          >
            {tx('Sign in to comment')}
          </Link>
        )
      )}
    </section>
  );
}

function CommentForm({
  postId,
  me,
  replyTo,
  onAdded,
  onCancel,
}: {
  postId: number;
  me: PostAuthor;
  replyTo?: PostComment;
  onAdded: (comment: PostComment) => void;
  onCancel?: () => void;
}) {
  const { tx } = useLocale();
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const label = replyTo ? tx('Reply to {0}', [replyTo.author.name]) : tx('Write a comment');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch<{ comment: PostComment }>(`/api/v1/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body, parent_id: replyTo?.id }),
      });
      setBody('');
      onAdded(res.comment);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex items-start gap-2.5">
      <PostAvatar name={me.name} url={me.avatar_url} team={me.is_team} size="sm" />
      <div className="min-w-0 flex-1">
        <textarea
          id={replyTo ? undefined : `comment-box-${postId}`}
          rows={body || replyTo ? 3 : 1}
          autoFocus={Boolean(replyTo)}
          maxLength={1000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-label={label}
          placeholder={label}
          className="blu-input min-h-[44px] py-2.5 text-base sm:text-sm"
        />
        {(body || replyTo) && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={busy || !body.trim()}
              className="rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-50"
            >
              {busy ? tx('Posting...') : replyTo ? tx('Reply') : tx('Comment')}
            </button>
            {onCancel && (
              <button type="button" onClick={onCancel} className="rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold">
                {tx('Cancel')}
              </button>
            )}
            <span className="text-xs text-blu-inkMuted">{tx('Everyone will see your name: {0}', [me.name])}</span>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}

function CommentRow({
  comment,
  canReply,
  onReply,
  onRemoved,
  onChanged,
}: {
  comment: PostComment;
  canReply: boolean;
  onReply: () => void;
  onRemoved: (comment: PostComment) => void;
  onChanged: (comment: PostComment) => void;
}) {
  const { locale, tx } = useLocale();
  const [draft, setDraft] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const link = 'min-h-[32px] font-semibold text-blu-inkSecondary hover:text-blu-ink hover:underline disabled:opacity-50';

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setNote('');
    try {
      await action();
    } catch (e) {
      setNote(e instanceof Error ? e.message : tx('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  const save = () =>
    run(async () => {
      const res = await apiFetch<{ comment: PostComment }>(`/api/v1/comments/${comment.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ body: draft }),
      });
      onChanged(res.comment);
      setDraft(null);
    });

  const remove = () =>
    run(async () => {
      await apiFetch(`/api/v1/comments/${comment.id}`, { method: 'DELETE' });
      onRemoved(comment);
    });

  const report = () =>
    run(async () => {
      await apiFetch('/api/v1/reports', {
        method: 'POST',
        body: JSON.stringify({ reportable_type: 'comment', reportable_id: comment.id, reason: 'inappropriate' }),
      });
      setNote(tx('Thank you. Our team will review this comment.'));
    });

  return (
    <article id={`comment-${comment.id}`} className="flex scroll-mt-24 items-start gap-2.5 rounded-xl target:bg-blu-ice">
      <PostAvatar name={comment.author.name} url={comment.author.avatar_url} team={comment.author.is_team} size="sm" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-blu-inkMuted">
          {comment.author.slug ? (
            <Link href={`/in/${comment.author.slug}`} className="text-sm font-bold text-blu-ink hover:text-blu-electric">
              {comment.author.name}
            </Link>
          ) : (
            <span className="text-sm font-bold text-blu-ink">{comment.author.name}</span>
          )}
          {comment.by_post_author && (
            <span className="rounded-full bg-blu-ice px-2 py-0.5 font-semibold text-blu-electricHover">{tx('Author')}</span>
          )}
          <time dateTime={comment.created_at}>{formatDate(comment.created_at, locale)}</time>
          {comment.edited_at && <span>· {tx('Edited')}</span>}
        </p>
        {draft === null ? (
          <PostText text={comment.body} className="mt-0.5 leading-relaxed text-blu-ink" />
        ) : (
          <textarea
            rows={3}
            autoFocus
            maxLength={1000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={tx('Edit comment')}
            className="blu-input mt-1 py-2.5 text-base sm:text-sm"
          />
        )}
        <div className="mt-0.5 flex flex-wrap items-center gap-x-4 text-xs">
          {draft !== null ? (
            <>
              <button type="button" disabled={busy || !draft.trim()} onClick={save} className={`${link} !text-blu-electric`}>
                {busy ? tx('Saving...') : tx('Save')}
              </button>
              <button type="button" onClick={() => setDraft(null)} className={link}>
                {tx('Cancel')}
              </button>
            </>
          ) : confirming ? (
            <>
              <span className="font-semibold text-rose-700">
                {comment.replies?.length ? tx('Delete this comment and its replies?') : tx('Delete this comment?')}
              </span>
              <button type="button" disabled={busy} onClick={remove} className={`${link} !text-rose-700`}>
                {tx('Delete')}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className={link}>
                {tx('Cancel')}
              </button>
            </>
          ) : (
            <>
              {canReply && (
                <button type="button" onClick={onReply} className={link}>
                  {tx('Reply')}
                </button>
              )}
              {comment.is_mine && (
                <button type="button" onClick={() => setDraft(comment.body)} className={link}>
                  {tx('Edit')}
                </button>
              )}
              {comment.can_delete && (
                <button type="button" onClick={() => setConfirming(true)} className={link}>
                  {tx('Delete')}
                </button>
              )}
              {!comment.is_mine && (
                <button type="button" disabled={busy} onClick={report} className={link}>
                  {tx('Report')}
                </button>
              )}
            </>
          )}
        </div>
        {note && (
          <p role="status" className="text-xs font-medium text-blu-inkSecondary">
            {note}
          </p>
        )}
      </div>
    </article>
  );
}
