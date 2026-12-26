'use client';

import { useEffect } from 'react';
import { useT } from '@/lib/i18n';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Accessible slide-up BottomSheet on mobile (< lg) and centered Modal on desktop (>= lg).
 */
export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: BottomSheetProps) {
  const tx = useT();
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-blu-ink/60 backdrop-blur-sm lg:items-center lg:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full flex-col rounded-t-panel bg-blu-surface text-blu-ink shadow-blu-sheet lg:max-w-lg lg:rounded-panel lg:border lg:border-blu-border"
      >
        {/* Mobile drag affordance pill */}
        <div className="flex justify-center pt-3 lg:hidden" aria-hidden="true">
          <span className="h-1.5 w-10 rounded-full bg-blu-borderStrong" />
        </div>

        {/* Sticky Sheet Header */}
        <div className="flex items-start justify-between gap-4 border-b border-blu-border px-6 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-extrabold tracking-[-0.025em] text-blu-ink">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-sm text-blu-inkSecondary">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx('Close {0}', [title])}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blu-warm text-blu-ink transition hover:bg-blu-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body (extra bottom space so dropdown popovers never clip) */}
        <div className="flex-1 overflow-y-auto px-6 py-5 pb-28">{children}</div>

        {/* Optional Sticky Footer with Safe-Area Padding */}
        {footer && (
          <div className="border-t border-blu-border bg-blu-surface px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
