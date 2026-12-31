'use client';

import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { PhotoViewer } from '@/components/posts/PhotoViewer';
import type { WorkPost } from '@/types/pro';

export function PostPhotos({ post }: { post: WorkPost }) {
  const tx = useT();
  const [open, setOpen] = useState<number | null>(null);
  const photos = post.media.filter((m) => m.url);
  if (photos.length === 0) return null;

  const compare = post.kind === 'before_after' && photos.length === 2;
  const label = (index: number) =>
    compare
      ? [tx('Before'), tx('After')][index]
      : tx('Photo {0} of work by {1}', [index + 1, post.author.name]);

  return (
    <div className="-mx-5 mt-4 sm:-mx-6">
      {compare ? (
        <BeforeAfter
          before={resolveMediaUrl(photos[0].url) || ''}
          after={resolveMediaUrl(photos[1].url) || ''}
          onOpen={() => setOpen(0)}
        />
      ) : (
        <div className={`grid gap-0.5 ${photos.length > 1 ? 'grid-cols-2' : ''}`}>
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setOpen(index)}
              aria-label={tx('Open photo {0}', [index + 1])}
              className={`block bg-blu-iceSubtle focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blu-electric ${
                photos.length === 3 && index === 0 ? 'row-span-2' : ''
              }`}
            >
              <img
                src={resolveMediaUrl(photo.url) || ''}
                alt={label(index)}
                loading="lazy"
                width={photo.width || undefined}
                height={photo.height || undefined}
                // Very tall or wide photos are trimmed here and shown whole when opened.
                style={photos.length === 1 && photo.width && photo.height ? { aspectRatio: Math.min(1.9, Math.max(0.9, photo.width / photo.height)) } : undefined}
                className={
                  photos.length === 1
                    ? 'w-full object-cover'
                    : `h-full w-full object-cover ${
                        photos.length === 2 ? 'aspect-[4/5]' : photos.length === 3 && index === 0 ? '' : 'aspect-square'
                      }`
                }
              />
            </button>
          ))}
        </div>
      )}
      {open !== null && <PhotoViewer photos={photos} start={open} label={label} onClose={() => setOpen(null)} />}
    </div>
  );
}

function BeforeAfter({ before, after, onOpen }: { before: string; after: string; onOpen: () => void }) {
  const tx = useT();
  const [split, setSplit] = useState(50);
  const tag = 'pointer-events-none absolute top-3 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white';

  return (
    <div className="relative aspect-[4/3] select-none overflow-hidden bg-blu-iceSubtle focus-within:ring-2 focus-within:ring-inset focus-within:ring-blu-electric">
      <img src={after} alt={tx('After')} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={before}
        alt={tx('Before')}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      />
      <span className={`${tag} left-3`}>{tx('Before')}</span>
      <span className={`${tag} right-3`}>{tx('After')}</span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${split}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm font-bold text-blu-ink shadow-md">
          ↔
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        aria-label={tx('Slide to compare before and after')}
        className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
      />
      <button
        type="button"
        onClick={onOpen}
        aria-label={tx('See full photos')}
        className="absolute bottom-3 right-3 rounded-full bg-black/65 p-2.5 text-white hover:bg-black/85"
      >
        <Maximize2 className="h-4 w-4" />
      </button>
    </div>
  );
}
