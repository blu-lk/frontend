import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const IS_PROD = process.env.NODE_ENV === 'production';
const IS_LOCAL_HTTP =
  (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('http://localhost') ||
  (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('http://127.0.0.1');
export const USE_SECURE_COOKIES = IS_PROD && !IS_LOCAL_HTTP;

export const SESSION_COOKIE_NAME = USE_SECURE_COOKIES ? '__Host-blu_session' : 'blu_session';
export const CSRF_COOKIE_NAME = 'blu_csrf';
export const BFF_SESSION_SENTINEL = '__bff_cookie__';

const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const ADMIN_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

export interface BffSessionData {
  token: string;
  expiresAt: number; // Unix ms
  isPrivileged: boolean;
}

export function getBackendBaseUrl(): string {
  const raw =
    process.env.BLU_API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://127.0.0.1:8000';
  return raw.replace(/\/$/, '');
}

function getBffSecret(): string {
  const secret = process.env.BLU_BFF_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (IS_PROD) {
    console.warn('[Blu BFF] BLU_BFF_SECRET is not set or too short. Set a 32+ char secret in production.');
  }
  return 'blu-local-dev-bff-secret-replace-before-production-deploy';
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(getBffSecret()));
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export function generateCsrfToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export async function encryptSessionData(data: BffSessionData): Promise<string> {
  const key = await deriveAesKey();
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return `${bytesToBase64Url(iv)}.${bytesToBase64Url(new Uint8Array(cipherBuffer))}`;
}

export async function decryptSessionData(rawCookie?: string | null): Promise<BffSessionData | null> {
  if (!rawCookie || !rawCookie.includes('.')) return null;
  const [ivPart, cipherPart] = rawCookie.split('.', 2);
  if (!ivPart || !cipherPart) return null;

  try {
    const key = await deriveAesKey();
    const iv = base64UrlToBytes(ivPart);
    const cipher = base64UrlToBytes(cipherPart);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      cipher as BufferSource
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuffer)) as Partial<BffSessionData>;
    if (
      typeof parsed.token !== 'string' ||
      parsed.token.length < 8 ||
      typeof parsed.expiresAt !== 'number'
    ) {
      return null;
    }
    if (Date.now() >= parsed.expiresAt) {
      return null;
    }
    return {
      token: parsed.token,
      expiresAt: parsed.expiresAt,
      isPrivileged: Boolean(parsed.isPrivileged),
    };
  } catch {
    return null;
  }
}

export async function readCurrentSession(): Promise<BffSessionData | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  return decryptSessionData(raw);
}

export async function attachSessionCookies(
  response: NextResponse,
  token: string,
  expiresAtIso?: string | null,
  isPrivileged = false
): Promise<string> {
  const fallbackMs = Date.now() + (isPrivileged ? ADMIN_MAX_AGE_SECONDS : DEFAULT_MAX_AGE_SECONDS) * 1000;
  const parsedMs = expiresAtIso ? Date.parse(expiresAtIso) : Number.NaN;
  const expiresAt = Number.isFinite(parsedMs) && parsedMs > Date.now() ? parsedMs : fallbackMs;
  const maxAge = Math.max(60, Math.floor((expiresAt - Date.now()) / 1000));

  const encrypted = await encryptSessionData({ token, expiresAt, isPrivileged });
  const csrfToken = generateCsrfToken();

  response.cookies.set(SESSION_COOKIE_NAME, encrypted, {
    httpOnly: true,
    secure: USE_SECURE_COOKIES,
    sameSite: 'lax',
    path: '/',
    maxAge,
  });

  response.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: USE_SECURE_COOKIES,
    sameSite: 'lax',
    path: '/',
    maxAge,
  });

  return csrfToken;
}

export function clearSessionCookies(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: USE_SECURE_COOKIES,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  response.cookies.set(CSRF_COOKIE_NAME, '', {
    httpOnly: false,
    secure: USE_SECURE_COOKIES,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Enforce strict same-origin and double-submit CSRF checks for state-changing BFF requests.
 */
export async function verifyOriginAndCsrf(
  request: Request,
  options: { requireCsrfToken?: boolean } = {}
): Promise<NextResponse | null> {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return null;
  }

  const parsedUrl = new URL(request.url);
  const reqOrigin = parsedUrl.origin;
  const allowedOrigins = new Set<string>([reqOrigin]);

  const fwdProto = (request.headers.get('x-forwarded-proto') || parsedUrl.protocol.replace(':', '')).split(',')[0].trim();
  const hostHeader = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(',')[0].trim();
  if (hostHeader) {
    allowedOrigins.add(`${fwdProto}://${hostHeader}`);
  }

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedOrigins.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
    } catch {
      // ignore invalid site URL
    }
  }

  const originHeader = request.headers.get('origin');
  const refererHeader = request.headers.get('referer');

  if (originHeader) {
    if (!allowedOrigins.has(originHeader)) {
      return NextResponse.json(
        { status: false, code: 'CSRF_ORIGIN_MISMATCH', message: 'Cross-origin request rejected.' },
        { status: 403 }
      );
    }
  } else if (refererHeader) {
    try {
      if (!allowedOrigins.has(new URL(refererHeader).origin)) {
        return NextResponse.json(
          { status: false, code: 'CSRF_REFERER_MISMATCH', message: 'Cross-origin referer rejected.' },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json(
        { status: false, code: 'CSRF_REFERER_INVALID', message: 'Invalid referer header.' },
        { status: 403 }
      );
    }
  } else {
    return NextResponse.json(
      { status: false, code: 'CSRF_ORIGIN_MISSING', message: 'Missing Origin header for state-changing request.' },
      { status: 403 }
    );
  }

  if (options.requireCsrfToken !== false) {
    const store = await cookies();
    const cookieToken = store.get(CSRF_COOKIE_NAME)?.value || '';
    const headerToken = request.headers.get('x-blu-csrf') || '';

    if (!cookieToken || !headerToken || !timingSafeEqual(cookieToken, headerToken)) {
      return NextResponse.json(
        { status: false, code: 'CSRF_TOKEN_MISMATCH', message: 'Invalid or missing CSRF token.' },
        { status: 403 }
      );
    }
  }

  return null;
}
