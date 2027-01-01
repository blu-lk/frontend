import { NextResponse } from 'next/server';
import {
  attachSessionCookies,
  clearSessionCookies,
  getBackendBaseUrl,
  readCurrentSession,
  verifyOriginAndCsrf,
} from '@/lib/bff-session';
import { clientIpHeaders } from '@/lib/client-ip';

async function handleProxy(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const joined = (path || []).join('/');

  // Strict allowlist: only Laravel /api/* endpoints may be proxied.
  // Encoded dots and slashes are refused too: fetch() would turn "%2e%2e" back into "..".
  if (!joined.startsWith('api/') || joined.includes('..') || /%2e|%2f|%5c|\\/i.test(joined)) {
    return NextResponse.json({ status: false, message: 'Forbidden proxy target.' }, { status: 403 });
  }

  const method = request.method.toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const session = await readCurrentSession();

  if (isMutation) {
    // Enforce Origin check on every mutation, and double-submit CSRF token when authenticated.
    const csrfErr = await verifyOriginAndCsrf(request, {
      requireCsrfToken: Boolean(session),
    });
    if (csrfErr) return csrfErr;
  }

  const urlObj = new URL(request.url);
  const targetUrl = `${getBackendBaseUrl()}/${joined}${urlObj.search}`;

  const headers = new Headers();
  headers.set('Accept', 'application/json');

  const contentType = request.headers.get('content-type');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }
  const acceptLang = request.headers.get('accept-language');
  if (acceptLang) {
    headers.set('Accept-Language', acceptLang);
  }
  // Guests manage a Blu Match job with the private token they got when posting it.
  const matchToken = request.headers.get('x-match-manage-token');
  if (matchToken) {
    headers.set('X-Match-Manage-Token', matchToken);
  }
  for (const [name, value] of Object.entries(clientIpHeaders(request))) {
    headers.set(name, value);
  }
  if (session?.token) {
    headers.set('Authorization', `Bearer ${session.token}`);
  }

  const init: RequestInit = {
    method,
    headers,
    cache: 'no-store',
  };

  if (isMutation) {
    init.body = await request.arrayBuffer();
    // The new session must last only as long as the person chose when signing in.
    if (joined === 'api/v1/me/change-password' && session?.remember === false) {
      const body = await new Response(init.body).json().catch(() => null);
      if (body && typeof body === 'object') init.body = JSON.stringify({ ...body, remember: false });
    }
  }

  const upstream = await fetch(targetUrl, init);
  const upstreamContentType = upstream.headers.get('content-type') || 'application/json';

  if (upstreamContentType.includes('application/json')) {
    const json = await upstream.json().catch(() => ({}));

    // Handle transparent session cookie rotation after password change or account closure.
    let rotatedToken: string | null = null;
    let rotatedExpiresAt: string | null = null;
    if (joined === 'api/v1/me/change-password' && upstream.ok && typeof json.token === 'string') {
      rotatedToken = json.token;
      rotatedExpiresAt = typeof json.token_expires_at === 'string' ? json.token_expires_at : null;
    }

    // Never expose raw Sanctum tokens to browser JavaScript.
    if (json && typeof json === 'object') {
      delete json.token;
      delete json.api_token;
      if (json.data && typeof json.data === 'object') {
        delete json.data.api_token;
      }
    }

    const response = NextResponse.json(json, { status: upstream.status });

    if (rotatedToken) {
      await attachSessionCookies(response, rotatedToken, rotatedExpiresAt, Boolean(session?.isPrivileged), session?.remember);
    } else if (
      (joined === 'api/v1/me/close-account' || joined === 'api/delete-account' || joined === 'api/delete-user-account') &&
      upstream.ok
    ) {
      clearSessionCookies(response);
    } else if (upstream.status === 401 && session) {
      clearSessionCookies(response);
    }

    return response;
  }

  const rawBody = await upstream.arrayBuffer();
  return new NextResponse(rawBody, {
    status: upstream.status,
    headers: { 'Content-Type': upstreamContentType },
  });
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
