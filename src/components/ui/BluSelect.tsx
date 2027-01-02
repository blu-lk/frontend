'use client';

import { useEffect, useId, useRef, useState } from 'react';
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
  placeholder = 'Select…',
  ariaLabel,
  name,
  theme = 'light',
  className = '',
  size = 'md',
}: BluSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);

    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-opt-idx="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  function onTriggerKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) => {
        if (options.length === 0) return -1;
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        return (prev + delta + options.length) % options.length;
      });
    } else if (open && e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (open && e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, options.length - 1));
    } else if (open && (e.key === 'Enter' || e.key === ' ')) {
      if (activeIndex >= 0 && options[activeIndex]) {
        e.preventDefault();
        onChange(options[activeIndex].value);
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
  }

  const isDark = theme === 'dark';
  const paddingClass = size === 'lg' ? 'min-h-[50px] px-4 py-3 text-[15px]' : 'min-h-[46px] px-4 py-2.5 text-[15px]';

  let lastGroup: string | undefined;

  return (
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onTriggerKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border text-left font-medium transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${paddingClass} ${
          isDark
            ? open
              ? 'border-blu-sky bg-blu-charcoal3 text-white'
              : 'border-blu-sky/25 bg-blu-charcoal2 text-white hover:border-blu-sky/60'
            : open
              ? 'border-blu-electric bg-blu-surface text-blu-ink ring-4 ring-blu-electric/15'
              : 'border-blu-borderStrong bg-blu-surface text-blu-ink hover:border-blu-ink'
        }`}
      >
        <span className={`truncate ${selected ? '' : isDark ? 'text-blu-darkMuted' : 'text-blu-inkMuted'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            open ? 'rotate-180' : ''
          } ${isDark ? 'text-blu-darkMuted' : 'text-blu-inkSecondary'}`}
        />
      </button>

      {open && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`blu-popover-enter absolute left-0 right-0 z-[70] mt-2 max-h-72 overflow-y-auto overscroll-contain rounded-2xl border p-1.5 shadow-blu-elevated ${
            isDark
              ? 'border-blu-sky/25 bg-blu-charcoal2 text-white'
              : 'border-blu-borderStrong bg-blu-surface text-blu-ink'
          }`}
        >
          {options.map((opt, idx) => {
            const showGroup = opt.group && opt.group !== lastGroup;
            if (opt.group) lastGroup = opt.group;
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;
            return (
              <div key={`${opt.group || ''}-${opt.value}`}>
                {showGroup && (
                  <p
                    className={`px-3 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-[0.14em] ${
                      isDark ? 'text-blu-darkMuted' : 'text-blu-inkMuted'
                    }`}
                  >
                    {opt.group}
                  </p>
                )}
                <button
                  type="button"
                  role="option"
                  data-opt-idx={idx}
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[14.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                    isSelected
                      ? isDark
                        ? 'bg-blu-electric text-white'
                        : 'bg-blu-ice font-semibold text-blu-electric'
                      : isActive
                        ? isDark
                          ? 'bg-white/[0.1] text-white'
                          : 'bg-blu-warm text-blu-ink'
                        : isDark
                          ? 'text-blu-iceInk hover:bg-white/[0.08]'
                          : 'text-blu-ink hover:bg-blu-warm'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
