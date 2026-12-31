'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, ArrowRight, ImagePlus, Send, X } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { preparePhotos, readDraft, writeDraft } from '@/lib/post-helpers';
import { PhotoConsent, PostOptions, type PostVisibility } from '@/components/posts/PostOptions';
import type { WorkPost } from '@/types/pro';

const MAX_PHOTOS = 4;
const MAX_TEXT = 3000;

interface Photo {
  /** A newly chosen file, or the id of a photo already in the post. */
  file?: File;
  id?: number;
  url: string;
}
interface Draft {
  body: string;
  categoryId: number | null;
  visibility: PostVisibility;
}

/**
 * Short updates and before-and-after posts. They share text and photos, so switching keeps both.
 * Changes a published post when `editing` is given.
 */
export function UpdateForm({
  compare,
  asTeam,
  draftKey,
  defaultCategoryId = null,
  editing,
  onPosted,
  onCancel,
}: {
  compare: boolean;
  asTeam: boolean;
  draftKey?: string;
  defaultCategoryId?: number | null;
  editing?: WorkPost;
  onPosted: (post: WorkPost) => void;
  onCancel?: () => void;
}) {
  const tx = useT();
  const [body, setBody] = useState(editing?.body ?? '');
  const [photos, setPhotos] = useState<Photo[]>(
    () => editing?.media.map((m) => ({ id: m.id, url: resolveMediaUrl(m.url) || '' })) ?? []
  );
  const [categoryId, setCategoryId] = useState(editing ? (editing.category?.id ?? null) : defaultCategoryId);
  const [visibility, setVisibility] = useState<PostVisibility>(editing?.visibility ?? 'public');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);
  const dragged = useRef<number | null>(null);

  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  useEffect(() => {
    const draft = draftKey ? readDraft<Draft>(draftKey) : null;
    if (draft?.body) {
      setBody(draft.body);
      setCategoryId(draft.categoryId);
      setVisibility(draft.visibility);
      setStatus(tx('We brought back your unfinished post.'));
    }
    setReady(true);
    // Only when the form opens: later language changes must not restore old text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);

  useEffect(() => {
    if (!ready || !draftKey) return;
    const timer = setTimeout(
      () => writeDraft(draftKey, body.trim() ? ({ body, categoryId, visibility } satisfies Draft) : null),
      400
    );
    return () => clearTimeout(timer);
  }, [ready, draftKey, body, categoryId, visibility]);

  const limit = compare ? 2 : MAX_PHOTOS;
  const used = compare ? photos.slice(0, 2) : photos;
  const added = used.filter((p) => p.file);

  function addPhotos(files: FileList | null) {
    if (!files) return;
    const room = limit - used.length;
    const chosen = Array.from(files).filter((f) => f.type.startsWith('image/'));
    setError(chosen.length > room ? tx('You can add up to {0} photos.', [limit]) : '');
    setPhotos((prev) => [...prev, ...chosen.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  }

  function removePhoto(index: number) {
    URL.revokeObjectURL(photos[index].url);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function movePhoto(from: number, to: number) {
    if (to < 0 || to >= photos.length || from === to) return;
    setPhotos((prev) => {
      const next = [...prev];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const files = await preparePhotos(added.map((p) => p.file!));
      if (!files) {
        setError(tx('These photos are too large together. Remove one and try again.'));
        return;
      }
      const fd = new FormData();
      if (!editing) fd.append('kind', compare ? 'before_after' : 'update');
      // When editing, empty values are sent too: they clear the text, trade or photos.
      if (editing || body.trim()) fd.append('body', body.trim());
      if (editing || categoryId) fd.append('category_id', String(categoryId ?? ''));
      fd.append('visibility', visibility);
      if (asTeam) fd.append('as_team', '1');
      if (files.length > 0) fd.append('consent_confirmed', consent ? '1' : '0');
      files.forEach((file) => fd.append('images[]', file));
      if (editing) {
        // New photos have no id yet, so -1, -2... stand for the first, second... file.
        used.forEach((p) => fd.append('photos[]', String(p.id ?? -1 - added.indexOf(p))));
        if (used.length === 0) fd.append('photos', '');
      }
      const res = await apiFetch<{ post: WorkPost }>(`/api/v1/me/posts${editing ? `/${editing.id}` : ''}`, {
        method: 'POST',
        body: fd,
      });
      if (editing) {
        onPosted(res.post);
        return;
      }
      photos.forEach((p) => URL.revokeObjectURL(p.url));
      setBody('');
      setPhotos([]);
      setConsent(false);
      if (draftKey) writeDraft(draftKey, null);
      setStatus(tx('Your post is now live.'));
      onPosted(res.post);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Your post could not be shared. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  const complete = compare ? used.length === 2 : body.trim() !== '' || used.length > 0;
  const canSubmit = complete && (added.length === 0 || consent);
  const left = MAX_TEXT - body.length;
  const photoButton = 'rounded-full bg-blu-charcoal/80 p-2 text-white hover:bg-blu-charcoal disabled:opacity-30';

  return (
    <form onSubmit={submit} className="space-y-4">
      <textarea
        rows={compare ? 2 : 4}
        maxLength={MAX_TEXT}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        aria-label={editing ? tx('Edit post') : tx('Post text')}
        placeholder={
          asTeam
            ? tx('Write an update for everyone on Blu.')
            : compare
              ? tx('What did you change? For example: a repainted wall or a cleaned kitchen.')
              : tx('What did you work on? For example: a place you cleaned or something you repaired.')
        }
        className="w-full resize-y border-0 bg-transparent p-0 text-lg leading-relaxed text-blu-ink placeholder:text-blu-inkMuted focus:outline-none focus:ring-0"
      />

      {(used.length > 0 || compare) && (
        <ul className="grid grid-cols-2 gap-2">
          {used.map((photo, index) => (
            <li
              key={photo.url}
              draggable
              onDragStart={() => (dragged.current = index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragged.current !== null) movePhoto(dragged.current, index);
                dragged.current = null;
              }}
              className="relative cursor-grab overflow-hidden rounded-xl bg-blu-iceSubtle"
            >
              <img src={photo.url} alt={tx('Selected photo {0}', [index + 1])} className="aspect-[4/3] w-full object-cover" />
              {compare && (
                <span className="absolute left-2 top-2 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white">
                  {index === 0 ? tx('Before') : tx('After')}
                </span>
              )}
              <button type="button" onClick={() => removePhoto(index)} aria-label={tx('Remove photo {0}', [index + 1])} className={`${photoButton} absolute right-2 top-2`}>
                <X className="h-4 w-4" />
              </button>
              {!compare && used.length > 1 && (
                <span className="absolute bottom-2 left-2 flex gap-1.5">
                  <button type="button" disabled={index === 0} onClick={() => movePhoto(index, index - 1)} aria-label={tx('Move photo {0} earlier', [index + 1])} className={photoButton}>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button type="button" disabled={index === used.length - 1} onClick={() => movePhoto(index, index + 1)} aria-label={tx('Move photo {0} later', [index + 1])} className={photoButton}>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </span>
              )}
            </li>
          ))}
          {compare &&
            used.length < 2 &&
            [tx('Add the before photo'), tx('Add the after photo')].slice(used.length).map((label, i) => (
              <li key={label}>
                {i === 0 ? (
                  <PhotoInput onPick={addPhotos} multiple className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blu-borderStrong p-3 text-center text-sm font-semibold text-blu-ink hover:border-blu-electric">
                    <ImagePlus className="h-6 w-6 text-blu-electric" aria-hidden="true" />
                    {label}
                  </PhotoInput>
                ) : (
                  <span className="flex aspect-[4/3] items-center justify-center rounded-xl border-2 border-dashed border-blu-border p-3 text-center text-sm text-blu-inkMuted">
                    {tx('Then the after photo')}
                  </span>
                )}
              </li>
            ))}
        </ul>
      )}
      {compare && used.length === 2 && (
        <button type="button" onClick={() => movePhoto(0, 1)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-electric hover:underline">
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          {tx('Swap before and after')}
        </button>
      )}
      {added.length > 0 && <PhotoConsent checked={consent} onChange={setConsent} />}

      <div className="flex flex-wrap items-center gap-2 border-t border-blu-iceSubtle pt-4">
        {!compare && used.length < MAX_PHOTOS && (
          <PhotoInput onPick={addPhotos} multiple className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-ink">
            <ImagePlus className="h-4 w-4 text-blu-electric" aria-hidden="true" />
            {tx('Add photos')}
          </PhotoInput>
        )}
        <PostOptions categoryId={categoryId} onCategory={setCategoryId} visibility={visibility} onVisibility={asTeam ? undefined : setVisibility} />
        <span className="ml-auto flex items-center gap-3">
          {left <= 300 && (
            <span className={`text-xs tabular-nums ${left <= 50 ? 'font-bold text-rose-700' : 'text-blu-inkMuted'}`}>
              {tx('{0} left', [left])}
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
            {editing ? (busy ? tx('Saving...') : tx('Save')) : busy ? tx('Posting...') : tx('Post')}
          </button>
        </span>
      </div>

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
    </form>
  );
}

function PhotoInput({
  onPick,
  multiple,
  className,
  children,
}: {
  onPick: (files: FileList | null) => void;
  multiple?: boolean;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`${className} focus-within:ring-2 focus-within:ring-blu-electric`}>
      {children}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          onPick(e.target.files);
          e.target.value = '';
        }}
      />
    </label>
  );
}
