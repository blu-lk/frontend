'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import en from '@/i18n/en.json';
import si from '@/i18n/si.json';
import ta from '@/i18n/ta.json';

export type BluLocale = 'en' | 'si' | 'ta';

const DICTIONARIES = { en, si, ta } as const;
export type BluDictionary = typeof en;

interface LocaleContextValue {
  locale: BluLocale;
  dict: BluDictionary;
  setLocale: (next: BluLocale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readLocaleCookie(): BluLocale {
  if (typeof document === 'undefined') return 'en';
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith('blu_locale=')) {
      const value = decodeURIComponent(trimmed.slice('blu_locale='.length));
      if (value === 'en' || value === 'si' || value === 'ta') return value;
    }
  }
  return 'en';
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<BluLocale>('en');

  useEffect(() => {
    const saved = readLocaleCookie();
    setLocaleState(saved);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = saved;
    }
  }, []);

  const setLocale = useCallback((next: BluLocale) => {
    setLocaleState(next);
    if (typeof document !== 'undefined') {
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `blu_locale=${encodeURIComponent(next)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
      document.documentElement.lang = next;
    }
  }, []);

  return (
    <LocaleContext.Provider value={{ locale, dict: DICTIONARIES[locale], setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return { locale: 'en' as BluLocale, dict: en, setLocale: () => {} };
  }
  return ctx;
}
