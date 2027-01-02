import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  theme?: 'light' | 'dark';
  leftIcon?: ReactNode;
}

export function Input({
  label,
  hint,
  error,
  theme = 'light',
  leftIcon,
  id,
  className = '',
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const isDark = theme === 'dark';

  return (
    <div className="min-w-0">
      {label && (
        <label
          htmlFor={inputId}
          className={`mb-1.5 block text-sm font-semibold ${
            isDark ? 'text-blu-darkInk' : 'text-blu-ink'
          }`}
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${
              isDark ? 'text-blu-darkMuted' : 'text-blu-inkMuted'
            }`}
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
          className={`min-h-[48px] w-full rounded-control border px-4 py-3 text-[15.5px] transition-[border-color,box-shadow,background-color] duration-150 focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
            leftIcon ? 'pl-11' : ''
          } ${
            error
              ? 'border-blu-danger bg-blu-surface text-blu-ink focus:border-blu-danger focus:ring-blu-danger/15'
              : isDark
                ? 'border-white/15 bg-blu-charcoal2 text-white placeholder:text-blu-darkMuted focus:border-blu-electric focus:ring-blu-electric/20'
                : 'border-blu-borderStrong bg-blu-surface text-blu-ink placeholder:text-blu-inkMuted focus:border-blu-electric focus:ring-blu-electric/15'
          } ${className}`.trim()}
          {...rest}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-semibold text-blu-danger">
          {error}
        </p>
      )}
      {hint && !error && (
        <p
          id={hintId}
          className={`mt-1.5 text-xs ${isDark ? 'text-blu-darkMuted' : 'text-blu-inkMuted'}`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({
  label,
  hint,
  error,
  id,
  className = '',
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;

  return (
    <div className="min-w-0">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-blu-ink">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
        className={`w-full rounded-control border px-4 py-3 text-[15.5px] text-blu-ink placeholder:text-blu-inkMuted transition-[border-color,box-shadow,background-color] duration-150 focus:outline-none focus:ring-4 disabled:opacity-60 ${
          error
            ? 'border-blu-danger focus:border-blu-danger focus:ring-blu-danger/15'
            : 'border-blu-borderStrong bg-blu-surface focus:border-blu-electric focus:ring-blu-electric/15'
        } ${className}`.trim()}
        {...rest}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-semibold text-blu-danger">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-xs text-blu-inkMuted">
          {hint}
        </p>
      )}
    </div>
  );
}
