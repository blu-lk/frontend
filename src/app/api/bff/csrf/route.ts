import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { CSRF_COOKIE_NAME, USE_SECURE_COOKIES, generateCsrfToken } from '@/lib/bff-session';

export async function GET() {
  const store = await cookies();
  const existing = store.get(CSRF_COOKIE_NAME)?.value;
  const needsNew = !existing || existing.length < 16;
  const csrfToken = needsNew ? generateCsrfToken() : existing;

  const res = NextResponse.json({ status: true, csrfToken });
  if (needsNew) {
    res.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false,
      secure: USE_SECURE_COOKIES,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}
