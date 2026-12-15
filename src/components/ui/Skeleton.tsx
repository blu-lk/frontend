import type { ReactNode } from 'react';

export function Skeleton({
  className = '',
  theme = 'light',
}: {
  className?: string;
  theme?: 'light' | 'dark';
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-control ${
        theme === 'dark' ? 'bg-white/10' : 'bg-[#E9E7E1]'
      } ${className}`.trim()}
    />
  );
}

export function TalentCardSkeleton() {
  return (
    <div className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-7">
      <div className="flex items-center gap-4">
        <Skeleton className="h-14 w-14 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-blu-border/70 pt-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

export function JobRowSkeleton() {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-blu-border p-6 last:border-b-0 sm:flex-row sm:items-center sm:px-8">
      <div className="flex-1 space-y-3">
        <Skeleton className="h-4 w-52" />
        <Skeleton className="h-6 w-72" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11 rounded-full" />
        <Skeleton className="h-11 w-36 rounded-full" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actions,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="rounded-panel border border-blu-border bg-blu-surface px-6 py-12 text-center sm:px-10 sm:py-16">
      {icon && (
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blu-warm text-blu-inkMuted">
          {icon}
        </div>
      )}
      <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink">
        {title}
      </h3>
      <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-blu-inkSecondary">
        {description}
      </p>
      {actions && <div className="mt-7 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
