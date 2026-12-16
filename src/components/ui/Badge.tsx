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
  identity: 'bg-[#F4F7FF] text-[#1D4ED8] border border-[#DCE6FF]',
  qualification: 'bg-[#F5F6F8] text-[#1F2937] border border-[#DCE0E8]',
  openToWork: 'bg-white text-[#111318] border border-[#D4D7DF] shadow-[0_1px_1px_rgba(17,19,24,0.04)]',
  charcoal: 'bg-[#111318] text-white border border-[#111318]',
  salary: 'bg-[#F5F6F8] text-[#111318] border border-[#DFE3EA] tabular-nums',
  selfDeclared: 'bg-[#FAF9F7] text-[#525866] border border-[#E5E7EB]',
  neutral: 'bg-[#F6F6F4] text-[#374151] border border-[#E5E7EB]',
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
          className="h-1.5 w-1.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
