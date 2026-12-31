'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';

const LINK = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]}'])/g;

/** Post text with web links made clickable. Long text starts shortened unless `full` is set. */
export function PostText({ text, full = false, className = '' }: { text: string; full?: boolean; className?: string }) {
  const tx = useT();
  const long = !full && (text.length > 420 || text.split('\n').length > 8);
  const [open, setOpen] = useState(false);

  return (
    <div className={className}>
      <p className={`whitespace-pre-line break-words ${long && !open ? 'line-clamp-6' : ''}`}>
        {text.split(LINK).map((part, index) =>
          index % 2 ? (
            <a
              key={index}
              href={part}
              target="_blank"
              rel="nofollow ugc noopener noreferrer"
              className="break-all text-blu-electric hover:underline"
            >
              {part}
            </a>
          ) : (
            part
          )
        )}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="mt-1 text-sm font-semibold text-blu-electric hover:underline"
        >
          {open ? tx('Show less') : tx('Read more')}
        </button>
      )}
    </div>
  );
}
