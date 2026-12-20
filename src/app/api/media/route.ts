import { NextRequest, NextResponse } from 'next/server';

function getAllowedOrigins(): Set<string> {
  const candidates = [
    process.env.BLU_API_INTERNAL_URL,
    process.env.NEXT_PUBLIC_MEDIA_URL,
    process.env.NEXT_PUBLIC_API_URL,
    'https://api.blu.lk',
    'http://127.0.0.1:8000',
    'http://127.0.0.1:8010',
    'http://localhost:8000',
  ];
  const origins = new Set<string>();
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      origins.add(new URL(raw).origin);
    } catch {
      // ignore invalid env value
    }
  }
  return origins;
}

const ALLOWED_PATH_PREFIXES = ['/storage/', '/images/'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get('url');
  if (!rawUrl) {
    return NextResponse.json({ error: 'Missing url parameter.' }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: 'Invalid url parameter.' }, { status: 400 });
  }

  if (target.protocol !== 'https:' && target.protocol !== 'http:') {
    return NextResponse.json({ error: 'Unsupported protocol.' }, { status: 400 });
  }

  const allowedOrigins = getAllowedOrigins();
  if (!allowedOrigins.has(target.origin)) {
    return NextResponse.json({ error: 'Origin not permitted.' }, { status: 403 });
  }

  const normalizedPath = target.pathname;
  const pathAllowed =
    !normalizedPath.includes('..') &&
    ALLOWED_PATH_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix));
  if (!pathAllowed) {
    return NextResponse.json({ error: 'Path not permitted.' }, { status: 403 });
  }

  try {
    const upstream = await fetch(target.toString(), {
      method: 'GET',
      redirect: 'error',
      cache: 'force-cache',
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: 'Media not found.' }, { status: upstream.status });
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('image/')) {
      return NextResponse.json({ error: 'Unsupported media type.' }, { status: 415 });
    }

    const buf = await upstream.arrayBuffer();
    if (buf.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Media exceeds size limit.' }, { status: 413 });
    }

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to fetch media.' }, { status: 502 });
  }
}
