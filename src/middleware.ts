import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || request.url;
  const legacy: Record<string, string> = {
    '/home': '/',
    '/service-list': '/professionals', '/category-list': '/categories',
    '/blog-list': '/blog', '/partner-with-blu': '/employers', '/about-us': '/about',
    '/contact-us': '/contact', '/privacy-policy': '/legal/privacy-policy',
    '/term-conditions': '/legal/terms', '/refund-policy': '/legal/refund-policy',
    '/help-support': '/legal/help-support', '/data-deletion-request': '/legal/data-deletion',
    '/my-bookings': '/dashboard?tab=settings',
  };
  if (legacy[pathname]) return NextResponse.redirect(new URL(legacy[pathname], siteOrigin), 301);
  if (pathname.startsWith('/service-detail/')) {
    return NextResponse.redirect(new URL('/professionals', siteOrigin), 301);
  }
  const detail = pathname.match(/^\/(worker-detail|blog-details)\/(\d+)$/);
  if (detail) {
    const target = detail[1] === 'worker-detail' ? '/workers/' : '/blog/';
    return NextResponse.redirect(new URL(target + detail[2], siteOrigin), 301);
  }

  if (pathname === '/account' || pathname.startsWith('/account/')) {
    const destination = new URL('/dashboard?tab=settings', siteOrigin);
    const response = NextResponse.redirect(destination, 307);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  }

  // Meaningful 301 SEO redirects for retired marketplace discovery routes.
  if (pathname === '/services' || pathname.startsWith('/services/')) {
    const dest = new URL('/professionals', siteOrigin);
    return NextResponse.redirect(dest, 301);
  }

  if (pathname === '/partner') {
    const dest = new URL('/employers', siteOrigin);
    return NextResponse.redirect(dest, 301);
  }

  // Dormant booking/home tools redirect cleanly to the curated Trade Toolkit hub.
  if (pathname === '/tools/bookings' || pathname === '/tools/home') {
    const dest = new URL('/tools', siteOrigin);
    return NextResponse.redirect(dest, 301);
  }

  // Retired marketplace booking & payment checkout routes return genuine HTTP 410 Gone with noindex.
  if (pathname === '/book' || pathname.startsWith('/book/') || pathname === '/book-service' || pathname.startsWith('/book-service/') || pathname.startsWith('/payment/payhere')) {
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>410 Gone | BLU Professional Network</title>
  <style>
    body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#EDF3FF;color:#1A335D;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;}
    .card{max-width:520px;background:#fff;border:1px solid #D4E2F7;border-radius:18px;padding:40px;text-align:center;}
    .tag{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#3268C6;}
    h1{margin:12px 0 10px;font-size:28px;line-height:1.15;letter-spacing:-.03em;color:#1A335D;}
    p{margin:0 0 24px;font-size:14px;line-height:1.6;color:#4A5D7A;}
    .actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;}
    a{text-decoration:none;font-size:13px;font-weight:600;padding:11px 22px;border-radius:999px;}
    .primary{background:#19345F;color:#DAEAFE;}
    .secondary{border:1px solid #B8CDED;color:#1A335D;background:#fff;}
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
    pathname === '/companies/register' ||
    pathname.startsWith('/api/bff/') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/employer') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/account') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/sign-in') ||
    pathname.startsWith('/sign-up') ||
    pathname.startsWith('/verify-email') ||
    pathname.startsWith('/auth/magic-login')
  ) {
    const res = NextResponse.next();
    res.headers.set('Cache-Control', 'private, no-store');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/home',
    '/service-list', '/category-list', '/service-detail/:path*', '/worker-detail/:path*',
    '/blog-list', '/blog-details/:path*', '/partner-with-blu', '/about-us', '/contact-us',
    '/privacy-policy', '/term-conditions', '/refund-policy', '/help-support', '/data-deletion-request',
    '/my-bookings',
    '/services',
    '/services/:path*',
    '/partner',
    '/tools/bookings',
    '/tools/home',
    '/book/:path*',
    '/book-service/:path*',
    '/companies/register',
    '/api/bff/:path*',
    '/payment/payhere/:path*',
    '/dashboard/:path*',
    '/employer/:path*',
    '/onboarding/:path*',
    '/account/:path*',
    '/admin/:path*',
    '/sign-in',
    '/sign-up',
    '/verify-email',
    '/auth/magic-login/:path*',
  ],
};
