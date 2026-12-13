import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Meaningful 301 SEO redirects for retired marketplace discovery routes.
  if (pathname === '/services' || pathname.startsWith('/services/')) {
    const dest = new URL('/professionals', request.url);
    return NextResponse.redirect(dest, 301);
  }

  if (pathname === '/partner') {
    const dest = new URL('/employers', request.url);
    return NextResponse.redirect(dest, 301);
  }

  // Dormant booking/home tools redirect cleanly to the curated Trade Toolkit hub.
  if (pathname === '/tools/bookings' || pathname === '/tools/home') {
    const dest = new URL('/tools', request.url);
    return NextResponse.redirect(dest, 301);
  }

  // Retired marketplace booking & payment checkout routes return genuine HTTP 410 Gone with noindex.
  if (pathname.startsWith('/book/') || pathname.startsWith('/payment/payhere')) {
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 Gone | Blu Professional Network</title>
  <style>
    body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#F7F6F2;color:#111318;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;}
    .card{max-width:520px;background:#fff;border:1px solid #E5E7EB;border-radius:24px;padding:40px;text-align:center;}
    .tag{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#0055FF;}
    h1{margin:12px 0 10px;font-size:28px;line-height:1.15;letter-spacing:-.03em;}
    p{margin:0 0 24px;font-size:14px;line-height:1.6;color:#525866;}
    .actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;}
    a{text-decoration:none;font-size:13px;font-weight:600;padding:11px 22px;border-radius:999px;}
    .primary{background:#111318;color:#fff;}
    .secondary{border:1px solid #E5E7EB;color:#111318;background:#fff;}
  </style>
</head>
<body>
  <main class="card">
    <div class="tag">HTTP 410 · Route Retired</div>
    <h1>This legacy booking page is no longer active</h1>
    <p>Blu has evolved into Sri Lanka's professional identity, portfolio, and career platform for skilled technicians and tradespeople. Historical account records remain safely archived.</p>
    <div class="actions">
      <a class="primary" href="/professionals">Discover Professionals</a>
      <a class="secondary" href="/">Go to Blu Home</a>
    </div>
  </main>
</body>
</html>`;
    return new NextResponse(html, {
      status: 410,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    });
  }

  // Ensure private dashboard, auth, and admin routes are never indexed by search engines.
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/employer') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/account') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/sign-in') ||
    pathname.startsWith('/sign-up') ||
    pathname.startsWith('/forgot-password')
  ) {
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/services',
    '/services/:path*',
    '/partner',
    '/tools/bookings',
    '/tools/home',
    '/book/:path*',
    '/payment/payhere/:path*',
    '/dashboard/:path*',
    '/employer/:path*',
    '/onboarding/:path*',
    '/account/:path*',
    '/admin/:path*',
    '/sign-in',
    '/sign-up',
    '/forgot-password',
  ],
};
