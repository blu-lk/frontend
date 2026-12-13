const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export function getApiUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  // Browser calls go through Next.js same-origin proxy to avoid CORS blocks and preflight lag.
  if (typeof window !== 'undefined') {
    return `/api-proxy${clean}`;
  }
  return `${API_BASE}${clean}`;
}

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_BASE}/${url.replace(/^\/+/, '')}`;
}

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem('blu_api_token');
  } catch {
    return null;
  }
}

type SsrCacheEntry = {
  data: unknown;
  freshUntil: number;
  staleUntil: number;
};

const globalForCache = globalThis as unknown as {
  __bluSsrCache?: Map<string, SsrCacheEntry>;
  __bluSsrInflight?: Map<string, Promise<unknown>>;
};

const ssrCache = globalForCache.__bluSsrCache ?? new Map<string, SsrCacheEntry>();
const ssrInflight = globalForCache.__bluSsrInflight ?? new Map<string, Promise<unknown>>();
if (typeof window === 'undefined') {
  globalForCache.__bluSsrCache = ssrCache;
  globalForCache.__bluSsrInflight = ssrInflight;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null; revalidate?: number | false } = {}
): Promise<T> {
  const { token, revalidate, headers, ...rest } = options;
  const authToken = token !== undefined ? token : getStoredToken();
  const method = (rest.method || 'GET').toUpperCase();
  const isServerPublicGet =
    typeof window === 'undefined' &&
    method === 'GET' &&
    !authToken &&
    typeof revalidate === 'number' &&
    revalidate > 0;

  const cacheKey = isServerPublicGet ? `${API_BASE}${path}` : '';

  const executeNetwork = async (): Promise<T> => {
    const mergedHeaders: Record<string, string> = {
      Accept: 'application/json',
      ...(headers as Record<string, string>),
    };

    if (rest.body && !(rest.body instanceof FormData) && !mergedHeaders['Content-Type']) {
      mergedHeaders['Content-Type'] = 'application/json';
    }

    if (authToken) {
      mergedHeaders.Authorization = `Bearer ${authToken}`;
    }

    const nextOpts: RequestInit & { next?: { revalidate?: number | false } } = {
      ...rest,
      headers: mergedHeaders,
    };

    if (typeof window === 'undefined' && revalidate !== undefined) {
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
      throw new ApiError(msg, res.status, errs);
    }

    const result = (json ?? {}) as T;
    if (isServerPublicGet && cacheKey) {
      const now = Date.now();
      ssrCache.set(cacheKey, {
        data: result,
        freshUntil: now + revalidate * 1000,
        staleUntil: now + Math.max(revalidate * 10, 600) * 1000,
      });
    }
    return result;
  };

  if (isServerPublicGet && cacheKey) {
    const now = Date.now();
    const cached = ssrCache.get(cacheKey);
    if (cached && now < cached.freshUntil) {
      return cached.data as T;
    }
    if (cached && now < cached.staleUntil) {
      if (!ssrInflight.has(cacheKey)) {
        const bg = executeNetwork()
          .catch(() => cached.data)
          .finally(() => ssrInflight.delete(cacheKey));
        ssrInflight.set(cacheKey, bg);
      }
      return cached.data as T;
    }
    const existing = ssrInflight.get(cacheKey);
    if (existing) {
      return existing as Promise<T>;
    }
    const req = executeNetwork().finally(() => ssrInflight.delete(cacheKey));
    ssrInflight.set(cacheKey, req);
    return req;
  }

  return executeNetwork();
}

export function formatLkr(amount?: number | string | null): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount ?? 0);
  if (Number.isNaN(num)) return 'LKR 0';
  return `LKR ${num.toLocaleString('en-LK', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
