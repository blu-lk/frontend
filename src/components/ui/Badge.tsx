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
  identity: 'bg-blu-electricTint text-blu-electric border border-blu-electric/20',
  qualification: 'bg-blu-verifiedTint text-blu-verified border border-blu-verified/20',
  openToWork: 'bg-blu-verifiedTint text-emerald-800 border border-emerald-200',
  charcoal: 'bg-blu-charcoal text-white border border-blu-charcoal',
  salary: 'bg-blu-verifiedTint text-emerald-800 border border-emerald-200 tabular-nums',
  selfDeclared: 'bg-blu-warm text-blu-inkSecondary border border-blu-border',
  neutral: 'bg-blu-warm text-blu-ink border border-blu-border/70',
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
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold leading-none ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {variant === 'openToWork' && (
        <span className="h-1.5 w-1.5 rounded-full bg-blu-verified" aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
