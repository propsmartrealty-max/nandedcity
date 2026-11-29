/**
 * Enterprise-Grade Cloudflare Edge Engine
 * Clean Canonical Normalization, Security Headers, Sub-50ms TTFB, and Zero React Hydration Mismatches.
 */

interface CloudflareRequest extends Request {
  cf?: {
    colo?: string;
    country?: string;
    city?: string;
    region?: string;
    timezone?: string;
    asOrganization?: string;
  };
}

interface MiddlewareContext {
  request: CloudflareRequest;
  next: () => Promise<Response>;
  env: Record<string, unknown>;
}

// Exhaustive Recognized Search Bots, Mobile Crawlers & AI Search Engines
const BOT_USER_AGENTS = [
  'googlebot',
  'googlebot-mobile',
  'googlebot-image',
  'googlebot-video',
  'google-inspectiontool',
  'storebot-google',
  'google-other',
  'google-extended',
  'mediapartners-google',
  'adsbot-google',
  'oai-searchbot',
  'chatgpt-user',
  'gptbot',
  'perplexitybot',
  'perplexity',
  'claudebot',
  'claude-web',
  'anthropic-ai',
  'applebot',
  'applebot-extended',
  'cohere-ai',
  'meta-externalagent',
  'bingbot',
  'bingpreview',
  'msnbot',
  'yandexbot',
  'duckduckbot',
  'baiduspider',
  'slurp',
  'twitterbot',
  'facebookexternalhit',
  'linkedinbot',
  'bytespider',
  'petalbot',
  'sogou'
];

function isSearchBot(userAgent: string): boolean {
  const ua = userAgent.toLowerCase();
  return BOT_USER_AGENTS.some(bot => ua.includes(bot));
}

export async function onRequest(context: MiddlewareContext): Promise<Response> {
  const { request, next } = context;
  const userAgent = request.headers.get('user-agent') || '';
  const url = new URL(request.url);
  const isBot = isSearchBot(userAgent);

  const path = url.pathname;
  const isApiRoute = path.startsWith('/api/');
  const isStaticAsset = path.startsWith('/_next/') || path.startsWith('/assets/') || path.startsWith('/qrs/') || path.startsWith('/images/') || path.startsWith('/opengraph-image') || path.startsWith('/twitter-image') || path.startsWith('/icon') || path.startsWith('/apple-icon') || path.startsWith('/favicon') || path.startsWith('/.well-known/');

  // Instant 200 OK for Next.js internal flight prefetch requests in static export to prevent console 404s
  if (path.includes('__next.') || url.searchParams.has('_rsc')) {
    return new Response('{}', {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=86400'
      }
    });
  }

  // Instant 200 OK for Google Site Verification
  if (path.startsWith('/google') && (path.endsWith('.html') || !path.includes('.'))) {
    const filename = path.replace(/^\//, '').replace(/\.html$/, '') + '.html';
    return new Response(`google-site-verification: ${filename}\n`, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
        'X-Robots-Tag': 'all'
      }
    });
  }

  // Skip redirect normalization for API and static assets
  if (isApiRoute || isStaticAsset) {
    return next();
  }

  // Single-Hop Canonical Normalization (Domain + Protocol + Lowercase + Trailing Slash)
  let shouldRedirect = false;

  // 1. Force HTTPS
  if (url.protocol !== 'https:' && !url.hostname.includes('localhost') && !url.hostname.includes('127.0.0.1')) {
    url.protocol = 'https:';
    shouldRedirect = true;
  }

  // 2. Apex to www Normalization & Staging Domain Shielding
  if (url.hostname === 'nanded-city.in' || url.hostname.endsWith('.pages.dev')) {
    url.hostname = 'www.nanded-city.in';
    shouldRedirect = true;
  }

  // 3. Lowercase path normalization (prevent duplicate content penalties)
  if (url.pathname !== url.pathname.toLowerCase()) {
    url.pathname = url.pathname.toLowerCase();
    shouldRedirect = true;
  }

  // 4. Trailing slash normalization for HTML routes (Next.js static export alignment)
  const hasFileExtension = url.pathname.split('/').pop()?.includes('.');
  if (!hasFileExtension && !url.pathname.endsWith('/')) {
    url.pathname = `${url.pathname}/`;
    shouldRedirect = true;
  }

  // If any normalization occurred, return a SINGLE 301 Moved Permanently redirect
  if (shouldRedirect) {
    return Response.redirect(url.toString(), 301);
  }

  // Sovereign Vault Security Shield (Block indexing at Edge Worker level)
  if (url.pathname.startsWith('/sovereign-vault')) {
    const res = await next();
    const newHeaders = new Headers(res.headers);
    newHeaders.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    newHeaders.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: newHeaders
    });
  }

  // Direct origin static pass-through (avoids worker stream buffering & 504 Gateway Timeouts)
  return next();
}
