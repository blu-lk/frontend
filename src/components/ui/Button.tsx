import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'charcoal' | 'outline' | 'outlineDark' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-blu-electric text-white hover:bg-blu-electricHover focus-visible:ring-blu-electric',
  charcoal:
    'bg-blu-charcoal text-white hover:bg-blu-charcoal2 focus-visible:ring-blu-electric',
  outline:
    'border border-blu-borderStrong bg-blu-surface text-blu-ink hover:border-blu-ink hover:bg-blu-warm focus-visible:ring-blu-electric',
  outlineDark:
    'border border-blu-sky/35 bg-blu-charcoal2/70 text-blu-iceInk backdrop-blur-md hover:border-blu-iceInk hover:bg-blu-charcoal3 focus-visible:ring-blu-sky',
  ghost:
    'bg-transparent text-blu-inkSecondary hover:bg-blu-warm hover:text-blu-ink focus-visible:ring-blu-electric',
  danger:
    'bg-blu-danger text-white hover:bg-red-800 focus-visible:ring-blu-danger',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-4 py-2 text-sm',
  md: 'min-h-[48px] px-6 py-3 text-[15px]',
  lg: 'min-h-[54px] px-8 py-3.5 text-base',
};

function buildButtonClasses(variant: ButtonVariant, size: ButtonSize, className = '') {
  return [
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold',
    'transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.97] motion-reduce:active:scale-100',
    'disabled:pointer-events-none disabled:opacity-45 max-w-full text-center sm:whitespace-nowrap',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={buildButtonClasses(variant, size, className)}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export interface LinkButtonProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function LinkButton({
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <Link href={href} className={buildButtonClasses(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
