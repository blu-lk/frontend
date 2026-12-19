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

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale] = useState<BluLocale>('en');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = 'en';
    }
  }, []);

  const setLocale = useCallback(() => {
    // Multilingual toggle paused; keep English active until full translation coverage is ready.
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
