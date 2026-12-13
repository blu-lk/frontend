import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { CSRF_COOKIE_NAME, generateCsrfToken } from '@/lib/bff-session';

export async function GET() {
  const store = await cookies();
  const existing = store.get(CSRF_COOKIE_NAME)?.value;
  const csrfToken = existing && existing.length >= 16 ? existing : generateCsrfToken();

  const res = NextResponse.json({ status: true, csrfToken });
  if (!existing) {
    res.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}
