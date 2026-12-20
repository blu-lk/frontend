import { NextResponse } from 'next/server';
import {
  attachSessionCookies,
  getBackendBaseUrl,
  verifyOriginAndCsrf,
} from '@/lib/bff-session';

export async function POST(request: Request) {
  const csrfErr = await verifyOriginAndCsrf(request, { requireCsrfToken: false });
  if (csrfErr) return csrfErr;

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: false, message: 'Invalid JSON request body.' }, { status: 400 });
  }

  const accountIntent =
    body.account_intent ||
    (body.user_type === 'user' ? 'employer' : 'professional');

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for') ||
    request.headers.get('x-real-ip');

  const remember = body.remember !== false;

  const upstream = await fetch(`${getBackendBaseUrl()}/api/v1/auth/register`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(clientIp ? { 'X-Forwarded-For': clientIp } : {}),
    },
    body: JSON.stringify({
      first_name: body.first_name,
      last_name: body.last_name,
      email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
      password: body.password,
      contact_number: body.contact_number,
      account_intent: accountIntent,
      preferred_locale: body.preferred_locale || 'en',
      remember,
    }),
    cache: 'no-store',
  });

  const payload = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return NextResponse.json(
      {
        status: false,
        message: payload.message || 'Registration failed.',
        errors: payload.errors,
      },
      { status: upstream.status || 422 }
    );
  }

  const user = payload.user ?? payload.data ?? null;
  const response = NextResponse.json(
    {
      status: true,
      user,
      token_expires_at: payload.token_expires_at ?? null,
    },
    { status: 201 }
  );

  if (payload.token) {
    await attachSessionCookies(
      response,
      String(payload.token),
      payload.token_expires_at,
      Boolean(user?.is_privileged),
      remember
    );
  }

  return response;
}
