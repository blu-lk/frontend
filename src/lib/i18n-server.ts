import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import si from '@/i18n/messages/si.json';
import ta from '@/i18n/messages/ta.json';
import { registerServerLocale, registerVisitorHeaders } from '@/lib/api';
import { clientIpHeaders } from '@/lib/client-ip';
import {
  createTranslate,
  LOCALE_COOKIE,
  parseLocale,
  type BluLocale,
  type Messages,
  type Translate,
} from '@/lib/translate';

const CATALOGUES: Record<BluLocale, Messages> = { en: {}, si, ta };

export const getLocale = cache(
  async (): Promise<BluLocale> => parseLocale((await cookies()).get(LOCALE_COOKIE)?.value)
);

/** Translator for server components: `const tx = await getT();` */
export const getT = cache(
  async (): Promise<Translate> => createTranslate(CATALOGUES[await getLocale()])
);

// Lets server-rendered pages request trade and skill names in the visitor's language.
registerServerLocale(getLocale);
registerVisitorHeaders(async () => clientIpHeaders({ headers: await headers() }));
