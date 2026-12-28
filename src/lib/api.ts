const API_BASE = (
  process.env.BLU_API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8000'
).replace(/\/$/, '');

const PUBLIC_MEDIA_BASE = (
  process.env.NEXT_PUBLIC_MEDIA_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8000'
).replace(/\/$/, '');

// Set by lib/i18n-server so this module stays importable from client components.
let resolveServerLocale: (() => Promise<string>) | null = null;
export function registerServerLocale(resolver: () => Promise<string>) {
  resolveServerLocale = resolver;
}

// Signed visitor address, so visitors do not share the website server's request limit.
let resolveVisitorHeaders: (() => Promise<Record<string, string>>) | null = null;
export function registerVisitorHeaders(resolver: () => Promise<Record<string, string>>) {
  resolveVisitorHeaders = resolver;
}

export const BFF_SESSION_SENTINEL = '__bff_cookie__';

export function getApiUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  // Browser calls always route through the same-origin Next.js BFF Route Handler,
  // which injects the Sanctum Bearer token from the encrypted HttpOnly session cookie.
  if (typeof window !== 'undefined') {
    if (clean.startsWith('/api/bff/')) {
      return clean;
    }
    return `/api/bff/proxy${clean}`;
  }
  return `${API_BASE}${clean}`;
}

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${PUBLIC_MEDIA_BASE}/${url.replace(/^\/+/, '')}`;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>, code?: string) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.code = code;
  }
}

export function readBrowserCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith('blu_csrf=')) {
      return decodeURIComponent(trimmed.slice('blu_csrf='.length));
    }
  }
  return null;
}

export function readBrowserLocale(): string {
  if (typeof document === 'undefined') return 'en';
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith('blu_locale=')) {
      const val = decodeURIComponent(trimmed.slice('blu_locale='.length));
      if (val === 'en' || val === 'si' || val === 'ta') return val;
    }
  }
  return 'en';
}

/**
 * Tokens are never stored in localStorage. Maintained as a no-op helper for legacy imports.
 */
export function getStoredToken(): string | null {
  return null;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null; revalidate?: number | false } = {}
): Promise<T> {
  const { token, revalidate, headers, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();
  const isBrowser = typeof window !== 'undefined';

  const mergedHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(headers as Record<string, string>),
  };

  if (rest.body && !(rest.body instanceof FormData) && !mergedHeaders['Content-Type']) {
    mergedHeaders['Content-Type'] = 'application/json';
  }

  if (isBrowser) {
    if (!mergedHeaders['Accept-Language']) {
      mergedHeaders['Accept-Language'] = readBrowserLocale();
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      const csrf = readBrowserCsrfToken();
      if (csrf) {
        mergedHeaders['X-Blu-CSRF'] = csrf;
      }
    }
  } else {
    if (!mergedHeaders['Accept-Language'] && resolveServerLocale) {
      mergedHeaders['Accept-Language'] = await resolveServerLocale();
    }
    // Stored responses are shared between visitors, so they must not depend on an address.
    if (revalidate === undefined && resolveVisitorHeaders) {
      Object.assign(mergedHeaders, await resolveVisitorHeaders());
    }
    if (token && token !== BFF_SESSION_SENTINEL) {
      // Explicit server-to-server Bearer token (only on server components/route handlers).
      mergedHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const nextOpts: RequestInit & { next?: { revalidate?: number | false } } = {
    ...rest,
    headers: mergedHeaders,
    ...(isBrowser ? { credentials: 'same-origin' as RequestCredentials } : {}),
  };

  // Standard Next.js fetch caching (compatible with Node.js, Vercel, AND Cloudflare Workers OpenNext).
  if (!isBrowser && method === 'GET' && !token && revalidate !== undefined) {
    nextOpts.next = { revalidate };
  }

  const res = await fetch(getApiUrl(path), nextOpts);
  const text = await res.text();
  let json: Record<string, unknown> | null = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const msg =
      (json && typeof json.message === 'string' && json.message) ||
      `Request failed (${res.status})`;
    const errs =
      (json && (json.errors as Record<string, string[]>)) ||
      (json && (json.all_message as Record<string, string[]>)) ||
      undefined;
    const code = json && typeof json.code === 'string' ? json.code : undefined;
    throw new ApiError(msg, res.status, errs, code);
  }

  return (json ?? {}) as T;
}

/**
 * Null only when the API says the item does not exist. A busy or failing API must not look like
 * a missing page: search engines remove pages that answer "not found", but retry after an error.
 */
export async function orMissing<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && [400, 404, 410].includes(error.status)) return null;
    throw error;
  }
}

export function formatLkr(amount?: number | string | null): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount ?? 0);
  if (Number.isNaN(num)) return 'LKR 0';
  return `LKR ${num.toLocaleString('en-LK', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
