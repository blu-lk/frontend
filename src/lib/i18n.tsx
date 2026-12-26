'use client';

import React, {
  createContext,
  use,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react';
import { useRouter } from 'next/navigation';
import en from '@/i18n/en.json';
import si from '@/i18n/si.json';
import ta from '@/i18n/ta.json';
import {
  createTranslate,
  LOCALE_COOKIE,
  type BluLocale,
  type Messages,
  type Translate,
} from '@/lib/translate';

export type { BluLocale } from '@/lib/translate';

const DICTIONARIES = { en, si, ta } as const;
export type BluDictionary = typeof en;

// Each catalogue is its own chunk, downloaded only by visitors who use that language.
const NO_MESSAGES: Messages = {};
const catalogues = new Map<BluLocale, Promise<Messages>>();
function loadMessages(locale: 'si' | 'ta'): Promise<Messages> {
  let pending = catalogues.get(locale);
  if (!pending) {
    pending = (
      locale === 'si' ? import('@/i18n/messages/si.json') : import('@/i18n/messages/ta.json')
    ).then(
      (module) => module.default as Messages,
      () => {
        catalogues.delete(locale);
        return NO_MESSAGES;
      }
    );
    catalogues.set(locale, pending);
  }
  return pending;
}

interface LocaleContextValue {
  locale: BluLocale;
  dict: BluDictionary;
  tx: Translate;
  setLocale: (next: BluLocale) => void;
}

const FALLBACK: LocaleContextValue = {
  locale: 'en',
  dict: en,
  tx: createTranslate(NO_MESSAGES),
  setLocale: () => {},
};
const LocaleContext = createContext<LocaleContextValue>(FALLBACK);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: BluLocale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<BluLocale>(initialLocale);
  const [, startTransition] = useTransition();
  const messages = locale === 'en' ? NO_MESSAGES : use(loadMessages(locale));

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(
    (next: BluLocale) => {
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
      // A transition keeps the page and any half-filled form in place while the language loads.
      startTransition(() => {
        setLocaleState(next);
        router.refresh();
      });
    },
    [router]
  );

  const value = useMemo(
    () => ({ locale, dict: DICTIONARIES[locale], tx: createTranslate(messages), setLocale }),
    [locale, messages, setLocale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function useT(): Translate {
  return useContext(LocaleContext).tx;
}
