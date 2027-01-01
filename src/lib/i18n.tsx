'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import en from '@/i18n/en.json';
import {
  createTranslate,
  type BluLocale,
  type Messages,
  type Translate,
} from '@/lib/translate';

export type { BluLocale } from '@/lib/translate';

export type BluDictionary = typeof en;

const NO_MESSAGES: Messages = {};
const EN_TRANSLATE = createTranslate(NO_MESSAGES);

interface LocaleContextValue {
  locale: BluLocale;
  dict: BluDictionary;
  tx: Translate;
  setLocale: (next: BluLocale) => void;
}

const FALLBACK: LocaleContextValue = {
  locale: 'en',
  dict: en,
  tx: EN_TRANSLATE,
  setLocale: () => {},
};
const LocaleContext = createContext<LocaleContextValue>(FALLBACK);

// English-only mode active: keeps all copy consistent while preserving translation catalogues for future re-enablement.
export function LocaleProvider({
  children,
}: {
  initialLocale?: BluLocale;
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = 'en';
  }, []);

  const setLocale = useCallback((_next: BluLocale) => {
    // Language switching intentionally disabled while English-only mode is active.
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale: 'en', dict: en, tx: EN_TRANSLATE, setLocale }),
    [setLocale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function useT(): Translate {
  return useContext(LocaleContext).tx;
}
