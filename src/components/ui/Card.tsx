import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'surface' | 'warm' | 'charcoal' | 'charcoalElevated' | 'interactive';

const VARIANT_CLASSES: Record<CardVariant, string> = {
  surface: 'rounded-panel border border-blu-border bg-blu-surface text-blu-ink',
  warm: 'rounded-panel border border-blu-border bg-blu-warm text-blu-ink',
  charcoal: 'rounded-panel border border-white/10 bg-blu-charcoal text-blu-darkInk',
  charcoalElevated: 'rounded-panel border border-white/15 bg-blu-charcoal2 text-blu-darkInk',
  interactive:
    'blu-hover-lift rounded-panel border border-blu-border bg-blu-surface text-blu-ink transition-[transform,border-color,box-shadow] duration-200 hover:border-blu-electric hover:shadow-blu-soft',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const PADDING_CLASSES = {
  none: '',
  sm: 'p-5',
  md: 'p-6 sm:p-7',
  lg: 'p-7 sm:p-9',
};

export function Card({
  variant = 'surface',
  padding = 'md',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`border-b border-blu-border pb-4 ${className}`.trim()}>{children}</div>;
}

export function CardFooter({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`mt-5 flex items-center justify-between border-t border-blu-border/70 pt-4 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
