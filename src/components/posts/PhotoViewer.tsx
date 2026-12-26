'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { useT } from '@/lib/i18n';
import type { PostPhoto } from '@/types/pro';

/** Full-screen photos. The native dialog keeps focus inside and closes with Escape. */
export function PhotoViewer({
  photos,
  start,
  label,
  onClose,
}: {
  photos: PostPhoto[];
  start: number;
  label: (index: number) => string;
  onClose: () => void;
}) {
  const tx = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(start);
  const many = photos.length > 1;
  // Closing the dialog first returns focus to the photo that was opened.
  const close = () => {
    dialog.current?.close();
    onClose();
  };
  const move = (step: number) => setIndex((i) => (i + step + photos.length) % photos.length);

  useEffect(() => {
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const button = 'absolute rounded-full bg-white/15 p-3 text-white hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white';

  return (
    <dialog
      ref={dialog}
      aria-label={label(index)}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === 'ArrowRight') move(1);
        if (e.key === 'ArrowLeft') move(-1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-black/90"
    >
      <img
        src={resolveMediaUrl(photos[index].url) || ''}
        alt={label(index)}
        className="pointer-events-none absolute inset-0 m-auto max-h-[90dvh] max-w-[94vw] object-contain"
      />
      <button type="button" onClick={close} aria-label={tx('Close')} className={`${button} right-4 top-4`}>
        <X className="h-5 w-5" />
      </button>
      {many && (
        <>
          <button type="button" onClick={() => move(-1)} aria-label={tx('Previous photo')} className={`${button} left-3 top-1/2 -translate-y-1/2`}>
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label={tx('Next photo')} className={`${button} right-3 top-1/2 -translate-y-1/2`}>
            <ChevronRight className="h-5 w-5" />
          </button>
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
            {index + 1} / {photos.length}
          </p>
        </>
      )}
    </dialog>
  );
}
