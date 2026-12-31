import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'identity'
  | 'qualification'
  | 'openToWork'
  | 'charcoal'
  | 'salary'
  | 'selfDeclared'
  | 'neutral';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  identity: 'bg-blu-ice text-blu-electric border border-blu-border',
  qualification: 'bg-blu-iceSubtle text-blu-ink border border-blu-border',
  openToWork: 'bg-blu-surface text-blu-ink border border-blu-borderStrong shadow-blu-soft',
  charcoal: 'bg-blu-charcoal text-blu-iceInk border border-blu-charcoal',
  salary: 'bg-blu-iceSubtle text-blu-ink border border-blu-border tabular-nums',
  selfDeclared: 'bg-blu-iceSubtle text-blu-inkSecondary border border-blu-border',
  neutral: 'bg-blu-ice text-blu-inkSecondary border border-blu-border',
};

export function Badge({
  variant = 'neutral',
  className = '',
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-semibold tracking-[-0.01em] leading-none ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {variant === 'openToWork' && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-emerald-600 ring-2 ring-emerald-600/20"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
