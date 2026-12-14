import { NextRequest, NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/bff-session';

export const dynamic = 'force-dynamic';

/**
 * Legacy PayHere IPN forwarder (POST /api/payhere/notify).
 *
 * Historical PayHere checkouts registered `https://blu.lk/api/payhere/notify`
 * before the Laravel API moved to `api.blu.lk`. Forwarding the raw payload
 * preserves delayed settlement and chargeback reconciliation while marketplace
 * checkout remains dormant.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.arrayBuffer();
  const headers = new Headers();

  const contentType = req.headers.get('content-type');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }
  headers.set('Accept', 'text/plain, application/json');

  const clientIp =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip');
  if (clientIp) {
    headers.set('X-Forwarded-For', clientIp);
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${getBackendBaseUrl()}/api/payhere/notify`, {
      method: 'POST',
      headers,
      body: rawBody.byteLength > 0 ? rawBody : undefined,
      cache: 'no-store',
    });
  } catch {
    return new NextResponse('Upstream payment reconciliation unavailable', {
      status: 502,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const upstreamText = await upstream.text();
  return new NextResponse(upstreamText, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
