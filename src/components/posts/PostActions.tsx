'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, MessageCircle, Send, Share2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import type { WorkPost } from '@/types/pro';

export function PostActions({
  post,
  commentCount,
  commentsOpen,
  onToggleComments,
}: {
  post: WorkPost;
  commentCount: number;
  commentsOpen: boolean;
  onToggleComments: () => void;
}) {
  const tx = useT();
  const router = useRouter();
  const { authenticated, loading } = useAuth();
  const [liked, setLiked] = useState(post.liked);
  const [count, setCount] = useState(post.like_count);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  // The page is first drawn signed out, then refreshed with this member's own likes.
  useEffect(() => {
    setLiked(post.liked);
    setCount(post.like_count);
  }, [post.liked, post.like_count]);

  async function toggleLike() {
    if (loading || busy) return;
    if (!authenticated) {
      router.push(`/sign-in?next=/updates/${post.id}`);
      return;
    }
    const next = !liked;
    setBusy(true);
    setNote('');
    setLiked(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      const res = await apiFetch<{ liked: boolean; like_count: number }>(`/api/v1/posts/${post.id}/like`, {
        method: next ? 'POST' : 'DELETE',
      });
      setLiked(res.liked);
      setCount(res.like_count);
    } catch (e) {
      setLiked(!next);
      setCount(count);
      setNote(e instanceof Error ? e.message : tx('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  const link = () => `${window.location.origin}/updates/${post.id}`;
  const shareText = () => post.title || (post.body || '').slice(0, 120) || tx('Work by {0} on Blu', [post.author.name]);

  async function share() {
    setNote('');
    if (navigator.share) {
      await navigator.share({ title: shareText(), url: link() }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(link());
      setNote(tx('Link copied.'));
    } catch {
      setNote(link());
    }
  }

  const button =
    'inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors hover:bg-blu-iceSubtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-blu-electric';

  return (
    <div className="mt-4 border-t border-blu-iceSubtle pt-2">
      <div className="-mx-3 flex flex-wrap items-center text-blu-inkSecondary">
        <button
          type="button"
          aria-pressed={liked}
          aria-label={tx('Like, {0} so far', [count])}
          onClick={toggleLike}
          className={`${button} ${liked ? 'text-rose-600' : ''}`}
        >
          <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} aria-hidden="true" />
          <span className="tabular-nums">{count > 0 ? count : tx('Like')}</span>
        </button>
        <button
          type="button"
          aria-expanded={commentsOpen}
          aria-label={tx('Comments, {0} so far', [commentCount])}
          onClick={onToggleComments}
          className={button}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {commentCount > 0 ? (
            <span className="tabular-nums">{commentCount}</span>
          ) : (
            <span className="hidden sm:inline">{tx('Comment')}</span>
          )}
        </button>
        {post.visibility === 'public' && post.moderation_status !== 'hidden' && (
          <span className="ml-auto flex">
            <button
              type="button"
              onClick={() =>
                window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText()} ${link()}`)}`, '_blank', 'noopener')
              }
              className={button}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </button>
            <button type="button" onClick={share} aria-label={tx('Share post')} className={button}>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{tx('Share')}</span>
            </button>
          </span>
        )}
      </div>
      {note && (
        <p role="status" className="break-all pb-1 text-xs font-medium text-blu-inkSecondary">
          {note}
        </p>
      )}
    </div>
  );
}
