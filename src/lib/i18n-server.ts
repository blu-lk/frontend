import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { registerServerLocale, registerVisitorHeaders } from '@/lib/api';
import { clientIpHeaders } from '@/lib/client-ip';
import {
  createTranslate,
  type BluLocale,
  type Translate,
} from '@/lib/translate';

// English-only mode active: always resolve 'en' regardless of older browser cookies.
export const getLocale = cache(async (): Promise<BluLocale> => 'en');

/** Translator for server components: `const tx = await getT();` */
export const getT = cache(async (): Promise<Translate> => createTranslate({}));

registerServerLocale(getLocale);
registerVisitorHeaders(async () => clientIpHeaders({ headers: await headers() }));
