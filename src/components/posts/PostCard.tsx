'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { BadgeCheck, Flag, Pencil, Trash2, Users } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { formatAge, formatDate } from '@/lib/translate';
import { ArticleBody } from '@/components/posts/ArticleBody';
import { PostActions } from '@/components/posts/PostActions';
import { PostAvatar } from '@/components/posts/PostAvatar';
import { PostComments } from '@/components/posts/PostComments';
import { PostPhotos } from '@/components/posts/PostPhotos';
import { PostText } from '@/components/posts/PostText';
import type { WorkPost } from '@/types/pro';

// Only downloaded when someone edits a post.
const UpdateForm = dynamic(() => import('@/components/posts/UpdateForm').then((m) => m.UpdateForm), { ssr: false });
const ArticleForm = dynamic(() => import('@/components/posts/ArticleForm').then((m) => m.ArticleForm), { ssr: false });

export function PostCard({
  post,
  showAuthor = true,
  full = false,
  onChanged,
  onDeleted,
}: {
  post: WorkPost;
  showAuthor?: boolean;
  /** The post's own page: whole text and comments open. */
  full?: boolean;
  onChanged?: (post: WorkPost) => void;
  onDeleted?: (id: number) => void;
}) {
  const { locale, tx } = useLocale();
  const [editing, setEditing] = useState<WorkPost | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [commentsOpen, setCommentsOpen] = useState(full);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  useEffect(() => setCommentCount(post.comment_count), [post.comment_count]);

  const canManage = post.is_mine && Boolean(onChanged && onDeleted);
  const isArticle = post.kind === 'article';
  const href = `/updates/${post.id}`;
  const cover = isArticle ? resolveMediaUrl(post.media.find((m) => m.url)?.url) : null;
  // Blogs being reviewed cannot be liked, commented on or shared yet.
  const isPublic = !post.moderation_status || post.moderation_status === 'published';
  const Title = full ? 'h1' : 'h3';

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

  const startEditing = () =>
    run(async () => {
      setEditing(
        isArticle && !post.content ? (await apiFetch<{ post: WorkPost }>(`/api/v1/posts/${post.id}`)).post : post
      );
    });

  const saved = (next: WorkPost) => {
    onChanged?.(next);
    setEditing(null);
  };

  const remove = () =>
    run(async () => {
      await apiFetch(`/api/v1/me/posts/${post.id}`, { method: 'DELETE' });
      onDeleted?.(post.id);
    });

  const report = () =>
    run(async () => {
      await apiFetch('/api/v1/reports', {
        method: 'POST',
        body: JSON.stringify({ reportable_type: 'post', reportable_id: post.id, reason: 'inappropriate' }),
      });
      setNote(tx('Thank you. Our team will review this post.'));
    });

  return (
    <article className="overflow-hidden rounded-2xl border border-blu-border bg-white p-5 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {showAuthor && <PostAvatar name={post.author.name} url={post.author.avatar_url} team={post.author.is_team} />}
          <div className="min-w-0">
            {showAuthor && (
              <>
                {post.author.slug ? (
                  <Link
                    href={`/in/${post.author.slug}`}
                    className="inline-flex max-w-full items-center gap-1 font-display text-base font-bold leading-snug text-blu-ink hover:text-blu-electric"
                  >
                    <span className="truncate">{post.author.name}</span>
                    {post.author.identity_verified && (
                      <BadgeCheck role="img" aria-label={tx('Identity Verified')} className="h-4 w-4 shrink-0 text-blu-electric" />
                    )}
                  </Link>
                ) : (
                  <p className="truncate font-display text-base font-bold leading-snug text-blu-ink">{post.author.name}</p>
                )}
                <p className="truncate text-xs text-blu-inkSecondary">
                  {(post.author.is_team
                    ? [tx('Blu team')]
                    : [post.author.headline || post.author.primary_trade, tx(post.author.district)]
                  )
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </>
            )}
            <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-blu-inkMuted">
              <Link href={href} className="hover:underline">
                {/* The age can tick over between the server and the browser. */}
                <time dateTime={post.created_at} title={formatDate(post.created_at, locale)} suppressHydrationWarning>
                  {full ? formatDate(post.created_at, locale) : formatAge(post.created_at, locale)}
                </time>
              </Link>
              {post.read_minutes && <span>· {tx('{0} min read', [post.read_minutes])}</span>}
              {post.edited_at && <span>· {tx('Edited')}</span>}
              {post.visibility === 'connections' && (
                <span className="inline-flex items-center gap-1">
                  · <Users className="h-3 w-3" aria-hidden="true" /> {tx('Connections only')}
                </span>
              )}
            </p>
          </div>
        </div>

        {canManage ? (
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => (editing ? setEditing(null) : startEditing())}
              aria-label={tx('Edit post')}
              className="rounded-lg p-2.5 text-blu-inkMuted hover:bg-blu-iceSubtle hover:text-blu-ink"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={tx('Delete post')}
              className="rounded-lg p-2.5 text-blu-inkMuted hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          !post.is_mine && (
            <button
              type="button"
              disabled={busy}
              onClick={report}
              aria-label={tx('Report post')}
              title={tx('Report post')}
              className="shrink-0 rounded-lg p-2.5 text-blu-inkMuted hover:bg-blu-iceSubtle hover:text-blu-ink"
            >
              <Flag className="h-4 w-4" />
            </button>
          )
        )}
      </header>

      {post.moderation_status === 'hidden' && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {tx('Hidden by Blu moderators.')} {post.moderation_note}
        </p>
      )}

      {post.moderation_status === 'pending' && (
        <p className="mt-3 rounded-xl bg-blu-ice px-3 py-2 text-xs font-medium text-[#1E3A8A]">
          {tx('Waiting for Blu to review. Only you and Blu can see this blog.')}
        </p>
      )}
      {post.moderation_status === 'rejected' && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {tx('Blu asked for changes. Edit your blog and send it again.')} {post.moderation_note}
        </p>
      )}

      {confirming && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">
          <span className="font-semibold">{tx('Delete this post and its photos permanently?')}</span>
          <button type="button" disabled={busy} onClick={remove} className="rounded-full bg-rose-600 px-3 py-1.5 font-semibold text-white disabled:opacity-60">
            {tx('Delete')}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="rounded-full border border-rose-200 bg-white px-3 py-1.5 font-semibold">
            {tx('Cancel')}
          </button>
        </div>
      )}
      {note && (
        <p role="status" className="mt-3 text-xs font-medium text-blu-inkSecondary">
          {note}
        </p>
      )}

      {editing ? (
        <div className="mt-5">
          {isArticle ? (
            <ArticleForm editing={editing} asTeam={post.author.is_team} onSaved={saved} onCancel={() => setEditing(null)} />
          ) : (
            <UpdateForm
              editing={editing}
              compare={post.kind === 'before_after'}
              asTeam={post.author.is_team}
              onPosted={saved}
              onCancel={() => setEditing(null)}
            />
          )}
        </div>
      ) : isArticle ? (
        <>
          <Title className={`mt-4 break-words font-display font-bold leading-tight tracking-[-0.02em] text-blu-ink ${full ? 'text-3xl sm:text-4xl' : 'text-xl'}`}>
            {full ? post.title : <Link href={href} className="hover:text-blu-electric">{post.title}</Link>}
          </Title>
          {full && post.content ? (
            <div className="mt-6">
              <ArticleBody content={post.content} photos={post.media} photoAlt={tx('Photo from “{0}”', [post.title])} />
            </div>
          ) : (
            <>
              <p className="mt-2 line-clamp-3 break-words text-base leading-relaxed text-blu-inkSecondary">{post.body}</p>
              {cover && (
                <Link href={href} tabIndex={-1} aria-hidden="true" className="-mx-5 mt-4 block bg-blu-iceSubtle sm:-mx-6">
                  <img src={cover} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                </Link>
              )}
              <Link href={href} className="mt-3 inline-block text-sm font-semibold text-blu-electric hover:underline">
                {tx('Read blog')}
              </Link>
            </>
          )}
        </>
      ) : (
        <>
          {post.body && <PostText text={post.body} full={full} className="mt-4 text-base leading-relaxed text-blu-ink" />}
          <PostPhotos post={post} />
        </>
      )}

      {!editing && post.category && (
        <p className="mt-4">
          <Link
            href={`/updates?category=${post.category.slug}`}
            className="inline-block rounded-full bg-blu-iceSubtle px-3 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:bg-blu-border"
          >
            {post.category.name}
          </Link>
        </p>
      )}

      {/* Left out while the server is still on a version without likes and comments. */}
      {isPublic && typeof post.like_count === 'number' && (
        <PostActions
          post={post}
          commentCount={commentCount}
          commentsOpen={commentsOpen}
          onToggleComments={() => {
            // On the post's own page comments stay open, so this goes to the comment box instead.
            if (full) document.getElementById(`comment-box-${post.id}`)?.focus();
            else setCommentsOpen((v) => !v);
          }}
        />
      )}
      {isPublic && commentsOpen && <PostComments postId={post.id} onCount={(n) => setCommentCount((c) => Math.max(0, c + n))} />}
    </article>
  );
}
