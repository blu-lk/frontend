'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Flag, Pencil, Trash2, Users } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/translate';
import type { WorkPost } from '@/types/pro';

export function PostCard({
  post,
  showAuthor = true,
  onChanged,
  onDeleted,
}: {
  post: WorkPost;
  showAuthor?: boolean;
  onChanged?: (post: WorkPost) => void;
  onDeleted?: (id: number) => void;
}) {
  const { locale, tx } = useLocale();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.body || '');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const canManage = post.is_mine && Boolean(onChanged && onDeleted);
  const photos = post.media.filter((m) => m.url);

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
      const res = await apiFetch<{ post: WorkPost }>(`/api/v1/me/posts/${post.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ body: draft }),
      });
      onChanged?.(res.post);
      setEditing(false);
    });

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
    <article className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {showAuthor &&
            (post.author.avatar_url ? (
              <img
                src={resolveMediaUrl(post.author.avatar_url) || ''}
                alt=""
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111318] text-xs font-bold text-white"
              >
                {post.author.name.slice(0, 2).toUpperCase()}
              </span>
            ))}
          <div className="min-w-0">
            {showAuthor && (
              <>
                {post.author.slug ? (
                  <Link
                    href={`/in/${post.author.slug}`}
                    className="inline-flex max-w-full items-center gap-1 font-display text-sm font-bold text-[#111318] hover:text-[#0055FF]"
                  >
                    <span className="truncate">{post.author.name}</span>
                    {post.author.identity_verified && (
                      <BadgeCheck
                        role="img"
                        aria-label={tx('Identity Verified')}
                        className="h-4 w-4 shrink-0 text-[#0055FF]"
                      />
                    )}
                  </Link>
                ) : (
                  <p className="truncate font-display text-sm font-bold text-[#111318]">{post.author.name}</p>
                )}
                <p className="truncate text-xs text-[#525866]">
                  {(post.author.slug
                    ? [post.author.headline || post.author.primary_trade, tx(post.author.district)]
                    : [tx('Blu team')]
                  )
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </>
            )}
            <p className="flex items-center gap-1.5 text-xs text-[#6E6E73]">
              <time dateTime={post.created_at}>
                {formatDate(post.created_at, locale)}
              </time>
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
              onClick={() => {
                setDraft(post.body || '');
                setEditing((v) => !v);
              }}
              aria-label={tx('Edit post')}
              className="rounded-lg p-2 text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#111318]"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={tx('Delete post')}
              className="rounded-lg p-2 text-[#6E6E73] hover:bg-rose-50 hover:text-rose-600"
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
              className="shrink-0 rounded-lg p-2 text-[#9CA3AF] hover:bg-[#F5F5F7] hover:text-[#111318]"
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

      {editing ? (
        <div className="mt-4 space-y-2">
          <textarea
            rows={4}
            maxLength={3000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={tx('Edit post')}
            className="blu-input text-sm"
          />
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={save} className="rounded-full bg-[#0055FF] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
              {tx('Save')}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="rounded-full border border-[#D2D2D7] px-4 py-2 text-xs font-semibold">
              {tx('Cancel')}
            </button>
          </div>
        </div>
      ) : (
        post.body && (
          <p className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-[#111318]">
            {post.body}
          </p>
        )
      )}

      {photos.length > 0 && (
        <div className={`mt-4 grid gap-2 ${photos.length > 1 ? 'grid-cols-2' : ''}`}>
          {photos.map((m, index) => (
            <a
              key={m.id}
              href={resolveMediaUrl(m.url) || '#'}
              target="_blank"
              rel="noreferrer"
              className="block overflow-hidden rounded-xl bg-[#F5F5F7]"
            >
              <img
                src={resolveMediaUrl(m.url) || ''}
                alt={tx('Photo {0} of work by {1}', [index + 1, post.author.name])}
                loading="lazy"
                width={m.width || undefined}
                height={m.height || undefined}
                className={photos.length > 1 ? 'aspect-square h-full w-full object-cover' : 'max-h-[560px] w-full object-contain'}
              />
            </a>
          ))}
        </div>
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
        <p role="status" className="mt-3 text-xs font-medium text-[#525866]">
          {note}
        </p>
      )}
    </article>
  );
}
