'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { compressImageForUpload } from '@/lib/cv-pdf';
import { useT } from '@/lib/i18n';
import type { WorkPost } from '@/types/pro';

const MAX_PHOTOS = 4;

export function PostComposer({
  onPosted,
  asTeam = false,
}: {
  onPosted: (post: WorkPost) => void;
  /** Administrators can post publicly as the Blu team without a worker profile. */
  asTeam?: boolean;
}) {
  const tx = useT();
  const [body, setBody] = useState('');
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [visibility, setVisibility] = useState<'public' | 'connections'>('public');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function addPhotos(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - photos.length;
    const chosen = Array.from(files).filter((f) => f.type.startsWith('image/'));
    setError(chosen.length > room ? tx('You can add up to {0} photos.', [MAX_PHOTOS]) : '');
    setPhotos((prev) => [
      ...prev,
      ...chosen.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) })),
    ]);
  }

  function removePhoto(index: number) {
    URL.revokeObjectURL(photos[index].url);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setDone(false);
    try {
      const fd = new FormData();
      if (body.trim()) fd.append('body', body.trim());
      fd.append('visibility', visibility);
      if (asTeam) fd.append('as_team', '1');
      if (photos.length > 0) fd.append('consent_confirmed', consent ? '1' : '0');
      for (const photo of photos) {
        fd.append('images[]', await compressImageForUpload(photo.file, 1600));
      }
      const res = await apiFetch<{ post: WorkPost }>('/api/v1/me/posts', { method: 'POST', body: fd });
      photos.forEach((p) => URL.revokeObjectURL(p.url));
      setBody('');
      setPhotos([]);
      setConsent(false);
      setDone(true);
      onPosted(res.post);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Your post could not be shared. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  const canSubmit = (body.trim() !== '' || photos.length > 0) && (photos.length === 0 || consent);

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
      <label className="block">
        <span className="font-display text-base font-bold text-[#111318]">{asTeam ? tx('Post as Blu') : tx('Share your work')}</span>
        <textarea
          rows={3}
          maxLength={3000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={
            asTeam
              ? tx('Write an update for everyone on Blu.')
              : tx('What did you work on? For example: a place you cleaned or something you repaired.')
          }
          className="blu-input mt-2 text-sm"
        />
      </label>

      {photos.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {photos.map((photo, index) => (
            <div key={photo.url} className="relative overflow-hidden rounded-xl">
              <img src={photo.url} alt={tx('Selected photo {0}', [index + 1])} className="aspect-square w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                aria-label={tx('Remove photo {0}', [index + 1])}
                className="absolute right-1 top-1 rounded-full bg-[#111318]/80 p-1.5 text-white hover:bg-rose-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#525866]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#0055FF]"
          />
          <span>
            {tx('I took these photos or may use them, and any people or private property shown have agreed to be shared.')}
          </span>
        </label>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label
            className={`inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] px-4 py-2 text-xs font-semibold text-[#111318] focus-within:ring-2 focus-within:ring-[#0055FF] ${
              photos.length >= MAX_PHOTOS ? 'opacity-50' : 'cursor-pointer hover:border-[#111318]'
            }`}
          >
            <ImagePlus className="h-4 w-4 text-[#0055FF]" />
            {tx('Add photos')}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={photos.length >= MAX_PHOTOS}
              className="sr-only"
              onChange={(e) => {
                addPhotos(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
          {!asTeam && (
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as typeof visibility)}
              aria-label={tx('Who can see this post')}
              className="rounded-full border border-[#D2D2D7] bg-white px-3 py-2 text-xs font-semibold text-[#111318]"
            >
              <option value="public">{tx('Everyone')}</option>
              <option value="connections">{tx('Connections only')}</option>
            </select>
          )}
        </div>
        <button
          type="submit"
          disabled={busy || !canSubmit}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0044CC] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {busy ? tx('Posting...') : tx('Post')}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="text-xs font-semibold text-emerald-700">
          {tx('Your post is now live.')}
        </p>
      )}
    </form>
  );
}
