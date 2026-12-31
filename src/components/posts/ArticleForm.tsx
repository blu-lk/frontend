'use client';

import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { isAdminUser, useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { articleText, mapPhotos, preparePhotos, readDraft, writeDraft } from '@/lib/post-helpers';
import { ArticleEditor } from '@/components/posts/ArticleEditor';
import { PhotoConsent, PostOptions } from '@/components/posts/PostOptions';
import type { ArticleNode, WorkPost } from '@/types/pro';

const MAX_PHOTOS = 8;
const MAX_TEXT = 15000;

interface Draft {
  title: string;
  content: ArticleNode | null;
  categoryId: number | null;
}

/** Writes a new blog, or edits one when `editing` is given. Members' blogs are reviewed by Blu first. */
export function ArticleForm({
  editing,
  asTeam = false,
  draftKey,
  defaultCategoryId = null,
  onSaved,
  onCancel,
}: {
  editing?: WorkPost;
  asTeam?: boolean;
  draftKey?: string;
  defaultCategoryId?: number | null;
  onSaved: (post: WorkPost) => void;
  onCancel?: () => void;
}) {
  const tx = useT();
  const { user } = useAuth();
  const reviewed = !isAdminUser(user);
  const files = useRef(new Map<number, { file: File; src: string }>());
  // Saved photos use their own positive ids, so new ones count down from -1.
  const nextPhoto = useRef(-1);
  // Loaded with the browser only, so the saved draft can be read straight away.
  const [saved] = useState<Draft | null>(() => (draftKey ? readDraft<Draft>(draftKey) : null));
  const [title, setTitle] = useState(editing?.title ?? saved?.title ?? '');
  const [content, setContent] = useState<ArticleNode | null>(() =>
    editing?.content
      ? mapPhotos(editing.content, (node) => ({
          ...node,
          attrs: { ...node.attrs, src: resolveMediaUrl(editing.media.find((m) => m.id === node.attrs?.photo)?.url) || '' },
        }))
      : (saved?.content ?? null)
  );
  const [initial, setInitial] = useState(content);
  const [editorKey, setEditorKey] = useState(0);
  const [categoryId, setCategoryId] = useState(
    editing ? (editing.category?.id ?? null) : saved ? saved.categoryId : defaultCategoryId
  );
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState(saved ? tx('We brought back your unfinished blog.') : '');

  useEffect(() => {
    const chosen = files.current;
    return () => chosen.forEach(({ src }) => URL.revokeObjectURL(src));
  }, []);

  const text = content ? articleText(content).trim() : '';
  const photos: number[] = [];
  if (content) mapPhotos(content, (node) => (node.attrs?.photo && photos.push(node.attrs.photo), node));
  const newPhotos = [...new Set(photos)].filter((photo) => files.current.has(photo));

  useEffect(() => {
    if (!draftKey) return;
    const timer = setTimeout(() => {
      const empty = !title.trim() && !text;
      writeDraft(
        draftKey,
        empty
          ? null
          : ({ title, content: content && mapPhotos(content, () => null), categoryId } satisfies Draft)
      );
    }, 600);
    return () => clearTimeout(timer);
  }, [draftKey, title, text, content, categoryId]);

  function addPhoto(file: File, alreadyInArticle: number) {
    if (alreadyInArticle >= MAX_PHOTOS) {
      setError(tx('You can add up to {0} photos.', [MAX_PHOTOS]));
      return null;
    }
    const photo = nextPhoto.current--;
    const src = URL.createObjectURL(file);
    files.current.set(photo, { file, src });
    return { photo, src };
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content) return;
    setError('');
    setStatus('');
    if (photos.length > MAX_PHOTOS) {
      setError(tx('You can add up to {0} photos.', [MAX_PHOTOS]));
      return;
    }
    setBusy(true);
    try {
      const ready = await preparePhotos(newPhotos.map((photo) => files.current.get(photo)!.file));
      if (!ready) {
        setError(tx('These photos are too large together. Remove one and try again.'));
        return;
      }
      // The server matches each new photo in the text to its place in the upload: 0, 1... in a new
      // article, and -1, -2... when editing, where other numbers are photos already saved.
      const body = mapPhotos(content, (node) => {
        const photo = node.attrs?.photo ?? 0;
        const index = newPhotos.indexOf(photo);
        if (index >= 0) return { type: 'image', attrs: { photo: editing ? -1 - index : index } };
        return editing && photo > 0 ? { type: 'image', attrs: { photo } } : null;
      });
      const fd = new FormData();
      if (!editing) fd.append('kind', 'article');
      fd.append('title', title.trim());
      fd.append('content', JSON.stringify(body));
      if (editing || categoryId) fd.append('category_id', String(categoryId ?? ''));
      if (asTeam) fd.append('as_team', '1');
      if (ready.length > 0) fd.append('consent_confirmed', consent ? '1' : '0');
      ready.forEach((file) => fd.append('images[]', file));
      const { post } = await apiFetch<{ post: WorkPost }>(`/api/v1/me/posts${editing ? `/${editing.id}` : ''}`, {
        method: 'POST',
        body: fd,
      });
      if (!editing) {
        files.current.forEach(({ src }) => URL.revokeObjectURL(src));
        files.current.clear();
        if (draftKey) writeDraft(draftKey, null);
        setTitle('');
        setContent(null);
        setInitial(null);
        setEditorKey((k) => k + 1);
        setConsent(false);
        setStatus(
          post.moderation_status === 'pending'
            ? tx('Thank you. We will read your blog and tell you when it is live. You can find it under Posts in your dashboard.')
            : tx('Your blog is now live.')
        );
      }
      onSaved(post);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Your post could not be shared. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  const canSubmit =
    title.trim().length >= 3 && text !== '' && text.length <= MAX_TEXT && (newPhotos.length === 0 || consent);

  return (
    <form onSubmit={submit} className="space-y-4">
      <textarea
        rows={1}
        maxLength={160}
        value={title}
        onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))}
        aria-label={tx('Blog title')}
        placeholder={tx('Title')}
        className="w-full resize-none border-0 bg-transparent p-0 font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-blu-ink [field-sizing:content] placeholder:text-blu-inkMuted focus:outline-none focus:ring-0 sm:text-3xl"
      />
      <ArticleEditor key={editorKey} initial={initial} onChange={setContent} addPhoto={addPhoto} />
      {newPhotos.length > 0 && <PhotoConsent checked={consent} onChange={setConsent} />}

      <div className="flex flex-wrap items-center gap-2 border-t border-blu-iceSubtle pt-4">
        <PostOptions categoryId={categoryId} onCategory={setCategoryId} />
        <span className="ml-auto flex items-center gap-3">
          {text.length > MAX_TEXT - 1000 && (
            <span className={`text-xs tabular-nums ${text.length > MAX_TEXT ? 'font-bold text-rose-700' : 'text-blu-inkMuted'}`}>
              {tx('{0} left', [MAX_TEXT - text.length])}
            </span>
          )}
          {onCancel && (
            <button type="button" onClick={onCancel} className="min-h-[44px] rounded-full border border-blu-borderStrong px-5 text-sm font-semibold">
              {tx('Cancel')}
            </button>
          )}
          <button
            type="submit"
            disabled={busy || !canSubmit}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2.5 text-sm font-semibold text-white hover:bg-blu-electricHover disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {reviewed
              ? busy
                ? tx('Sending...')
                : tx('Send for review')
              : editing
                ? busy
                  ? tx('Saving...')
                  : tx('Save')
                : busy
                  ? tx('Posting...')
                  : tx('Publish blog')}
          </button>
        </span>
      </div>
      {reviewed && (
        <p className="text-xs text-blu-inkMuted">
          {editing?.moderation_status === 'published'
            ? tx('Blu will read your changes. Your blog is not public until they are approved.')
            : tx('Blu reads every blog before it goes public in the Blu Journal and on your profile.')}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}
      {status && (
        <p role="status" className="text-xs font-semibold text-emerald-700">
          {status}
        </p>
      )}
      {!editing && (title || text) && (
        <p className="text-xs text-blu-inkMuted">{tx('Your draft is saved in this browser, without photos.')}</p>
      )}
    </form>
  );
}
