'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { MoveHorizontal } from 'lucide-react';

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
}: {
  beforeUrl: string;
  afterUrl: string;
  title: string;
}) {
  const tx = useT();
  const [split, setSplit] = useState(50);

  return (
    <div className="relative select-none overflow-hidden rounded-2xl border border-blu-border bg-blu-charcoal">
      <div className="relative aspect-[16/10] w-full">
        {/* After (Full Base) */}
        <img
          src={afterUrl}
          alt={tx('{0} after completion', [title])}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Before (Clipped Overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <img
            src={beforeUrl}
            alt={tx('{0} before work', [title])}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {tx('Before')}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-blu-electric/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {tx('After')}
        </span>

        {/* Divider Line + Handle */}
        <div
          className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white shadow"
          style={{ left: `${split}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-blu-ink shadow-md">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Accessible Range Input */}
        <input
          type="range"
          min={5}
          max={95}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label={tx('Compare before and after photos for {0}', [title])}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
