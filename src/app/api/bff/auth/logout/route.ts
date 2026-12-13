import { NextResponse } from 'next/server';
import {
  clearSessionCookies,
  getBackendBaseUrl,
  readCurrentSession,
  verifyOriginAndCsrf,
} from '@/lib/bff-session';

export async function POST(request: Request) {
  const csrfErr = await verifyOriginAndCsrf(request, { requireCsrfToken: false });
  if (csrfErr) return csrfErr;

  const session = await readCurrentSession();
  if (session?.token) {
    try {
      await fetch(`${getBackendBaseUrl()}/api/v1/auth/logout`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        cache: 'no-store',
      });
    } catch {
      // Clear local session cookies even if upstream is unreachable.
    }
  }

  const response = NextResponse.json({ status: true, message: 'Signed out.' });
  clearSessionCookies(response);
  return response;
}
