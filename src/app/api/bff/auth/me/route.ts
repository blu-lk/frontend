import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  clearSessionCookies,
  CSRF_COOKIE_NAME,
  generateCsrfToken,
  getBackendBaseUrl,
  readCurrentSession,
  USE_SECURE_COOKIES,
} from '@/lib/bff-session';

export async function GET() {
  const session = await readCurrentSession();
  if (!session) {
    const res = NextResponse.json({ authenticated: false, user: null });
    return res;
  }

  try {
    const upstream = await fetch(`${getBackendBaseUrl()}/api/v1/auth/me`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      cache: 'no-store',
    });

    if (upstream.status === 401 || upstream.status === 403) {
      const res = NextResponse.json({ authenticated: false, user: null });
      clearSessionCookies(res);
      return res;
    }

    if (!upstream.ok) {
      // Transient backend errors or 429 throttling must never wipe a valid session cookie.
      return NextResponse.json(
        { authenticated: false, transient_error: true, user: null },
        { status: upstream.status }
      );
    }

    const payload = await upstream.json().catch(() => ({}));
    const store = await cookies();
    const existingCsrf = store.get(CSRF_COOKIE_NAME)?.value;

    const res = NextResponse.json({
      authenticated: true,
      user: payload.user ?? null,
      token_expires_at: payload.token_expires_at ?? new Date(session.expiresAt).toISOString(),
    });

    if (!existingCsrf) {
      res.cookies.set(CSRF_COOKIE_NAME, generateCsrfToken(), {
        httpOnly: false,
        secure: USE_SECURE_COOKIES,
        sameSite: 'lax',
        path: '/',
        maxAge: Math.max(60, Math.floor((session.expiresAt - Date.now()) / 1000)),
      });
    }

    return res;
  } catch {
    return NextResponse.json({ authenticated: false, user: null }, { status: 503 });
  }
}
