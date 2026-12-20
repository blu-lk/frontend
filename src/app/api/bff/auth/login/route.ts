import { NextResponse } from 'next/server';
import {
  attachSessionCookies,
  getBackendBaseUrl,
  verifyOriginAndCsrf,
} from '@/lib/bff-session';

export async function POST(request: Request) {
  const csrfErr = await verifyOriginAndCsrf(request, { requireCsrfToken: false });
  if (csrfErr) return csrfErr;

  let body: { email?: string; password?: string; remember?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: false, message: 'Invalid JSON request body.' }, { status: 400 });
  }

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for') ||
    request.headers.get('x-real-ip');

  const remember = body.remember !== false;

  const upstream = await fetch(`${getBackendBaseUrl()}/api/v1/auth/login`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(clientIp ? { 'X-Forwarded-For': clientIp } : {}),
    },
    body: JSON.stringify({
      email: (body.email || '').trim().toLowerCase(),
      password: body.password || '',
      remember,
    }),
    cache: 'no-store',
  });

  const payload = await upstream.json().catch(() => ({}));
  if (!upstream.ok || !payload.token) {
    return NextResponse.json(
      {
        status: false,
        message: payload.message || 'Invalid email or password.',
        errors: payload.errors,
      },
      { status: upstream.status || 401 }
    );
  }

  const user = payload.user ?? payload.data ?? null;
  const isPrivileged = Boolean(user?.is_privileged);

  const response = NextResponse.json({
    status: true,
    user,
    token_expires_at: payload.token_expires_at ?? null,
  });

  await attachSessionCookies(
    response,
    String(payload.token),
    payload.token_expires_at,
    isPrivileged,
    remember
  );
  return response;
}
