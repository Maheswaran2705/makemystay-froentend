// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { STATIC_410_GONE_PATHS } from '@/lib/seoPropertyRedirects';
import { SEO_212_GONE_PATHS, SEO_212_REDIRECTS } from '@/lib/seo212Rules';
import pgLocations from '@/data/pg-locations.json';

const VALID_BHK_AREAS = new Set(pgLocations.map((loc) => loc.slug.toLowerCase()));
const REMOVED_RENT_TYPE_RE = /^\/rent\/(flat|apartment|furnished|1rk|service-apartment)(?:\/.*)?$/;
const METRO_CITY_SLUGS = new Set(['bangalore', 'bengaluru', 'hyderabad', 'pune']);
const LEGACY_RENT_BHK_RE = /^\/rent\/(1bhk|2bhk|3bhk)\/([^/]+)$/;

// Routes that require live FastAPI backend data; return 503 Retry-After: 300 if backend is down.
const BACKEND_DEPENDENT_RE =
  /^\/(pg($|\/|-for-|-in-|-near-|-with-|-single-room)|rent($|\/)|1bhk($|\/)|2bhk($|\/)|3bhk($|\/)|1rk($|\/|-for-rent)|apartment-for-rent|service-apartment-for-rent|flats-in-bangalore|property\/|properties($|\/)|buy($|\/)|plots($|\/)|sitemap\.xml$)/;

const SERVICE_UNAVAILABLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Temporarily Unavailable | MakeMyStay</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:80px auto;padding:0 20px;color:#1f2937;line-height:1.6;">
  <h1 style="font-size:1.5rem;margin-bottom:0.75rem;">Temporarily Unavailable</h1>
  <p>MakeMyStay is experiencing a brief service interruption while refreshing listings. Please try again in a few minutes.</p>
</body>
</html>`;

let cachedBackendHealthy: boolean | null = null;
let cachedBackendCheckedAt = 0;

function resolveMiddlewareApiBase(): string {
  const raw = (
    process.env.SERVER_API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    process.env.VITE_API_BASE_URL ??
    process.env.VITE_API_URL ??
    ''
  ).trim();
  if (/^https?:\/\//i.test(raw)) return raw.replace(/\/+$/, '');
  if (process.env.NODE_ENV === 'development') {
    return 'http://127.0.0.1:8000/api/v1';
  }
  return 'https://makemystay.ai/api/v1';
}

async function isBackendReachable(): Promise<boolean> {
  const now = Date.now();
  const ttl = cachedBackendHealthy === false ? 2500 : 5000;
  if (cachedBackendHealthy !== null && now - cachedBackendCheckedAt < ttl) {
    return cachedBackendHealthy;
  }

  const probeUrl = `${resolveMiddlewareApiBase()}/realty/properties?limit=1`;
  for (let attempt = 0; attempt <= 1; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch(probeUrl, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.status < 500) {
        cachedBackendHealthy = true;
        cachedBackendCheckedAt = Date.now();
        return true;
      }
    } catch {
      clearTimeout(timer);
    }
    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  cachedBackendHealthy = false;
  cachedBackendCheckedAt = Date.now();
  return false;
}

/**
 * Middleware for 410 Gone enforcement, broken /rent/{type}/{area} redirects,
 * URL normalization, backend outage 503 handling, and query-param noindex headers.
 */
export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    // Keep raw pathname if malformed percent-encoding
  }

  // Normalize pathname: strip trailing slash (except root '/') and check lowercase
  const cleanPath = pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;
  const lowerPath = cleanPath.toLowerCase();
  const decodedClean = decodedPath.length > 1 && decodedPath.endsWith('/')
    ? decodedPath.slice(0, -1)
    : decodedPath;
  const decodedLower = decodedClean.toLowerCase();

  const buildCleanRedirectUrl = (destPath: string) => {
    const targetUrl = request.nextUrl.clone();
    const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || targetUrl.host;
    const cleanHost = forwardedHost.split(':')[0];
    if (!cleanHost.startsWith('localhost') && !cleanHost.startsWith('127.0.0.1')) {
      targetUrl.host = cleanHost.replace(/^www\./, '');
      targetUrl.port = '';
      targetUrl.protocol = 'https:';
    }
    targetUrl.pathname = destPath;
    targetUrl.search = '';
    return targetUrl;
  };

  // -1. Centralized 212-URL GSC audit rules (410 Gone & single-hop 301 redirects, stripping junk params)
  if (
    SEO_212_GONE_PATHS.has(lowerPath) ||
    SEO_212_GONE_PATHS.has(decodedLower)
  ) {
    return new NextResponse('Gone', {
      status: 410,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  const seo212Target = SEO_212_REDIRECTS[lowerPath] ?? SEO_212_REDIRECTS[decodedLower];
  if (seo212Target) {
    return NextResponse.redirect(buildCleanRedirectUrl(seo212Target), 301);
  }

  // 0. Immediate 410 Gone check for permanently removed or invalid URLs
  if (
    STATIC_410_GONE_PATHS.has(pathname) ||
    STATIC_410_GONE_PATHS.has(cleanPath) ||
    STATIC_410_GONE_PATHS.has(lowerPath) ||
    STATIC_410_GONE_PATHS.has(decodedPath) ||
    STATIC_410_GONE_PATHS.has(decodedClean) ||
    STATIC_410_GONE_PATHS.has(decodedLower)
  ) {
    return new NextResponse('Gone', {
      status: 410,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  // 0b. Removed /rent/{flat|apartment|furnished|1rk|service-apartment}/* -> 410 Gone
  if (REMOVED_RENT_TYPE_RE.test(lowerPath)) {
    return new NextResponse('Gone', {
      status: 410,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  // 0c. Broken /rent/{1bhk|2bhk|3bhk}/{area} -> 301 to /{type}/{area} ONLY when destination exists (200), else 410
  const bhkMatch = lowerPath.match(LEGACY_RENT_BHK_RE);
  if (bhkMatch) {
    const [, bhkType, area] = bhkMatch;
    if (VALID_BHK_AREAS.has(area)) {
      const targetUrl = request.nextUrl.clone();
      const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || targetUrl.host;
      if (!forwardedHost.startsWith('localhost') && !forwardedHost.startsWith('127.0.0.1')) {
        targetUrl.host = forwardedHost.split(':')[0].replace(/^www\./, '');
        targetUrl.port = '';
        targetUrl.protocol = 'https:';
      }
      targetUrl.pathname = `/${bhkType}/${area}`;
      return NextResponse.redirect(targetUrl, 301);
    }
    return new NextResponse('Gone', {
      status: 410,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  // 0d. Spaces in locality URLs, e.g. "/pg/hsr layout" or "/pg/kr%20puram" -> "/pg/hsr-layout"
  if (/^\/(pg|rent)\/[^/]*\s/.test(decodedLower)) {
    const spaced = request.nextUrl.clone();
    const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || spaced.host).split(':')[0];
    if (!host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
      spaced.host = host.replace(/^www\./, '');
      spaced.port = '';
      spaced.protocol = 'https:';
    }
    spaced.pathname = decodedLower.replace(/\s+/g, '-');
    spaced.search = '';
    return NextResponse.redirect(spaced, 301);
  }

  // 0e. City hubs only exist for metro cities. Old links like /properties/in/koramangala
  // 301 to the locality's PG page when we cover it, otherwise 410.
  const hubMatch = lowerPath.match(/^\/(properties|buy|plots)\/in\/([^/]+)$/);
  if (hubMatch && !METRO_CITY_SLUGS.has(hubMatch[2])) {
    if (VALID_BHK_AREAS.has(hubMatch[2])) {
      const hubTarget = request.nextUrl.clone();
      const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || hubTarget.host).split(':')[0];
      if (!host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
        hubTarget.host = host.replace(/^www\./, '');
        hubTarget.port = '';
        hubTarget.protocol = 'https:';
      }
      hubTarget.pathname = `/pg/${hubMatch[2]}`;
      hubTarget.search = '';
      return NextResponse.redirect(hubTarget, 301);
    }
    return new NextResponse('Gone', {
      status: 410,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  const url = request.nextUrl.clone();
  const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || url.host;
  const cleanHost = forwardedHost.split(':')[0]; // Strip any internal port (e.g. :3000)
  url.host = cleanHost;
  url.port = ''; // Clear internal port so redirects never point to localhost:3000
  if (!cleanHost.startsWith('localhost') && !cleanHost.startsWith('127.0.0.1')) url.protocol = 'https:';

  let shouldRedirect = false;

  // 1. Strip 'www.' from the hostname
  if (cleanHost.startsWith('www.')) {
    url.host = cleanHost.replace('www.', '');
    shouldRedirect = true;
  }

  // 1b. Strip trailing slash (except root '/') via 301
  if (pathname.length > 1 && pathname.endsWith('/')) {
    url.pathname = cleanPath;
    shouldRedirect = true;
  }

  // 2. Force lowercase URLs (skip api, _next, static files)
  if (
    !pathname.startsWith('/api') &&
    !pathname.startsWith('/_next') &&
    !pathname.match(/\.(.*)$/) && // skip files with extensions
    pathname !== pathname.toLowerCase()
  ) {
    url.pathname = pathname.toLowerCase();
    shouldRedirect = true;
  }

  // Execute canonical normalization redirects
  if (shouldRedirect) {
    return NextResponse.redirect(url, 301);
  }

  // 2b. Backend outage guard: never serve HTTP 500 or false 404 when FastAPI is unreachable.
  if (BACKEND_DEPENDENT_RE.test(lowerPath)) {
    const reachable = await isBackendReachable();
    if (!reachable) {
      return new NextResponse(SERVICE_UNAVAILABLE_HTML, {
        status: 503,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Retry-After': '300',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      });
    }
  }

  const response = NextResponse.next();

  // 3. Filter / parameter URLs must not be indexed (follow links, noindex page)
  if (
    searchParams.toString().length > 0 &&
    !pathname.startsWith('/api') &&
    !pathname.startsWith('/_next')
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }

  return response;
}

export const config = {
  matcher: [
    // Match all routes except _next, api, and static files
    '/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.).*)',
    '/rent/:path*',
    '/property/:path*',
    '/properties/:path*',
    '/pg/:path*',
    '/sitemap.xml',
  ],
};

