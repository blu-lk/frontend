'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface BluSelectOption {
  value: string;
  label: string;
  group?: string;
}

interface BluSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: BluSelectOption[];
  placeholder?: string;
  ariaLabel: string;
  name?: string;
  theme?: 'light' | 'dark';
  className?: string;
  size?: 'md' | 'lg';
}

export function BluSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  ariaLabel,
  name,
  theme = 'light',
  className = '',
  size = 'md',
}: BluSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleKey);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const isDark = theme === 'dark';
  const paddingClass = size === 'lg' ? 'min-h-[50px] px-4 py-3 text-[15px]' : 'min-h-[46px] px-4 py-2.5 text-[15px]';

  // Preserve optional group headers in option order.
  let lastGroup: string | undefined;

  return (
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border text-left font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0055FF] ${paddingClass} ${
          isDark
            ? open
              ? 'border-[#0055FF] bg-[#252830] text-white'
              : 'border-white/[0.14] bg-[#1D212A] text-white hover:border-white/30'
            : open
              ? 'border-[#0055FF] bg-white text-[#111318] ring-4 ring-[#0055FF]/15'
              : 'border-[#D2D2D7] bg-white text-[#111318] hover:border-[#252830]'
        }`}
      >
        <span className={`truncate ${selected ? '' : isDark ? 'text-[#9CA3AF]' : 'text-[#6E6E73]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          } ${isDark ? 'text-[#9CA3AF]' : 'text-[#525866]'}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute left-0 right-0 z-[70] mt-2 max-h-72 overflow-y-auto rounded-2xl border p-1.5 shadow-[0_24px_60px_-15px_rgba(17,19,24,0.35)] ${
            isDark
              ? 'border-white/[0.14] bg-[#1D212A] text-white'
              : 'border-[#D2D2D7] bg-white text-[#111318]'
          }`}
        >
          {options.map((opt) => {
            const showGroup = opt.group && opt.group !== lastGroup;
            if (opt.group) lastGroup = opt.group;
            const isSelected = opt.value === value;
            return (
              <div key={`${opt.group || ''}-${opt.value}`}>
                {showGroup && (
                  <p
                    className={`px-3 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-[0.14em] ${
                      isDark ? 'text-[#8C94A3]' : 'text-[#6E6E73]'
                    }`}
                  >
                    {opt.group}
                  </p>
                )}
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[14.5px] font-medium transition ${
                    isSelected
                      ? isDark
                        ? 'bg-[#0055FF] text-white'
                        : 'bg-[#EEF4FF] font-semibold text-[#0055FF]'
                      : isDark
                        ? 'text-[#E5E7EB] hover:bg-white/[0.08]'
                        : 'text-[#1E222A] hover:bg-[#F7F6F2]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0" />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
