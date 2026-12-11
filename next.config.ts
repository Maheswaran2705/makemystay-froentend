import type { NextConfig } from 'next';
import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({
    enabled: process.env.ANALYZE === 'true',
});

const nextConfig: NextConfig = {
    distDir: process.env.NEXT_DIST_DIR || '.next',
    output: 'standalone',
    reactStrictMode: true,
    poweredByHeader: false,
    experimental: {
        scrollRestoration: true,
    },
    eslint: { ignoreDuringBuilds: true },
    typescript: { ignoreBuildErrors: false },
    images: {
        formats: ['image/avif', 'image/webp'],
        qualities: [55, 60, 75, 85],
        deviceSizes: [640, 828, 1080, 1200, 1920],
        imageSizes: [16, 32, 48, 64, 96, 128, 256],
        remotePatterns: [
            { protocol: 'https', hostname: 'images.unsplash.com' },
            { protocol: 'https', hostname: '**.amazonaws.com' },
        ],
    },
    async headers() {
        return [
            // Backup copies of the site (old makemystayrealty.com domain and *.vercel.app on Vercel)
            // must never compete with makemystay.ai in search or AI answers. Production on
            // makemystay.ai is unaffected: these rules only match those hostnames.
            {
                source: '/:path*',
                has: [{ type: 'host', value: '(.*\\.)?makemystayrealty\\.com' }],
                headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
            },
            {
                source: '/:path*',
                has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
                headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
            },
            {
                source: '/_next/static/:path*',
                headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
            },
            {
                source: '/manifest.json',
                headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
            },
            {
                source: '/:path*',
                headers: [
                    { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    {
                        key: 'Permissions-Policy',
                        value: 'camera=(), microphone=(), geolocation=()',
                    },
                ],
            },
        ];
    },
    async redirects() {
        return [
            // GSC 404 audit (4 Dec 2026)
            { source: '/pg/kr', destination: '/pg/kr-puram', permanent: true },
            { source: '/pg/cv', destination: '/pg/cv-raman-nagar', permanent: true },
            { source: '/pg/electronic', destination: '/pg/electronic-city', permanent: true },
            { source: '/pg/manyata', destination: '/pg-near-manyata', permanent: true },
            { source: '/office/kalyani-tech-park', destination: '/pg/kr-puram', permanent: true },
            // /office/* pages never had listings matched to them and duplicated the /pg-near-* pages.
            { source: '/office/embassy-tech-village', destination: '/pg-near-embassy-techvillage', permanent: true },
            { source: '/office/rmz-ecoworld', destination: '/pg-near-rmz-ecoworld', permanent: true },
            { source: '/office/ecospace', destination: '/pg-near-ecospace', permanent: true },
            { source: '/office/manyata-tech-park', destination: '/pg-near-manyata', permanent: true },
            { source: '/office/bagmane-tech-park', destination: '/pg-near-bagmane-tech-park', permanent: true },
            { source: '/office/prestige-tech-park', destination: '/pg-near-prestige-tech-park', permanent: true },
            // Duplicate pages with the same content as their canonical versions.
            { source: '/pg-nearby', destination: '/pg-near-me', permanent: true },
            { source: '/plots', destination: '/plots/in/bangalore', permanent: true },
            { source: '/pg-near-kalyani-tech-park', destination: '/pg/kr-puram', permanent: true },
            { source: '/pg-for-boys-in-bangalore', destination: '/pg-for-boys', permanent: true },
            { source: '/pg-for-girls-in-bangalore', destination: '/pg-for-girls', permanent: true },
            { source: '/pg-in-bellandur-with-food', destination: '/pg/bellandur', permanent: true },
            { source: '/pg-in-vijayanagar-under-15000', destination: '/pg/rajajinagar', permanent: true },
            { source: '/blog/how-to-save-daily-commute-bangalore-it-corridors', destination: '/blog', permanent: true },
            { source: '/buy/:id(\\d+)-:rest(.*)', destination: '/property/:id', permanent: true },
            { source: '/plot/:id(\\d+)-:rest(.*)', destination: '/property/:id', permanent: true },
            {
                source: '/images/blog/hero-sunset.jpg',
                destination: '/images/blog/hero-sunset.webp',
                permanent: true,
            },
            { source: '/hsr-layout-vs-koramangala', destination: '/compare/hsr-layout-vs-koramangala', permanent: true },
            { source: '/hsr-layout-vs-bellandur', destination: '/compare/hsr-layout-vs-bellandur', permanent: true },
            { source: '/whitefield-vs-marathahalli', destination: '/compare/whitefield-vs-marathahalli', permanent: true },
            { source: '/koramangala-vs-indiranagar', destination: '/compare/koramangala-vs-indiranagar', permanent: true },
            { source: '/contact', destination: '/contact-us', permanent: true },
            { source: '/1-bhk', destination: '/1bhk', permanent: true },
            { source: '/buy/bangalore', destination: '/buy/in/bangalore', permanent: true },
            { source: '/plot/bangalore', destination: '/plots/in/bangalore', permanent: true },
            { source: '/properties/id/:id', destination: '/properties/:id', permanent: true },
            // Legacy tech-park / office URLs found as 404s in Search Console (Dec 2026)
            { source: '/office/embassy-techvillage', destination: '/office/embassy-tech-village', permanent: true },
            { source: '/office/itpl', destination: '/pg-near-itpl', permanent: true },
            { source: '/office/rmz-infinity', destination: '/pg-near-rmz-infinity', permanent: true },
            { source: '/office/helios-business-park', destination: '/pg-near-helios-business-park', permanent: true },
            { source: '/office/cessna-business-park', destination: '/pg-near-cessna-business-park', permanent: true },
            { source: '/office/electronic-city-phase-1', destination: '/pg/electronic-city', permanent: true },
            { source: '/office/wipro-sarjapur-campus', destination: '/pg/sarjapur-road', permanent: true },
            { source: '/office/rga-tech-park', destination: '/pg/sarjapur-road', permanent: true },
            { source: '/pg-near-manyata-tech-park', destination: '/pg-near-manyata', permanent: true },
            { source: '/pg-near-electronic-city-phase-1', destination: '/pg/electronic-city', permanent: true },
            { source: '/pg-near-wipro-sarjapur-campus', destination: '/pg/sarjapur-road', permanent: true },
            { source: '/pg-near-rga-tech-park', destination: '/pg/sarjapur-road', permanent: true },
            // Old gender wording -> current girls/boys pages (unknown areas still 404 there)
            { source: '/pg-for-female-in-:slug', destination: '/pg-for-girls-in-:slug', permanent: true },
            { source: '/pg-for-male-in-:slug', destination: '/pg-for-boys-in-:slug', permanent: true },
            { source: '/blog/ultimate-pg-rental-guide-bangalore', destination: '/blog/pg-in-bangalore-guide', permanent: true },
            // GSC clean-up (11 Dec 2026). These run before middleware, so they replace its 410s
            // and its redirects to empty, noindexed /2bhk and /3bhk pages. Every target was checked
            // live: it returns 200, is indexable and has listings.
            // Old /rent/{type}/{area} pages Google still crawls -> nearest page with listings.
            { source: '/rent/1rk/:area', destination: '/1rk-for-rent', permanent: true },
            {
                source: '/rent/:type(flat|apartment|furnished|service-apartment|3bhk)/:area(bellandur|btm|electronic-city|hebbal|hsr-layout|indiranagar|koramangala|marathahalli|sarjapur-road|whitefield)',
                destination: '/1bhk/:area',
                permanent: true,
            },
            { source: '/rent/2bhk/:area(electronic-city|hebbal|indiranagar|koramangala)', destination: '/1bhk/:area', permanent: true },
            { source: '/rent/:type(flat|apartment|furnished|2bhk|3bhk)/jp-nagar', destination: '/pg/jp-nagar', permanent: true },
            {
                source: '/rent/:type(flat|apartment|furnished|service-apartment|1bhk|2bhk|3bhk)/bangalore',
                destination: '/pg/bangalore',
                permanent: true,
            },
            // Plain /pg-in-{area} duplicates (already noindex + canonical) -> the real area page.
            // Price-tier (/pg-in-{area}-under-{n}) and feature (-with-food/ac) pages are not matched.
            {
                source: '/pg-in-:area(koramangala|brookefield|electronic-city|marathahalli|bellandur|kadubeesanahalli|hsr-layout|jp-nagar|jayanagar|indiranagar|halasuru|aecs-layout|btm|whitefield|bommanahalli|mahadevapura|hebbal|beml-layout)',
                destination: '/pg/:area',
                permanent: true,
            },
            // Removed listings Google still crawls -> their area page.
            { source: '/:prefix(rent|property)/:id(364|365|366|367)-:slug(.*)', destination: '/pg/hsr-layout', permanent: true },
            { source: '/:prefix(pg|rent)/154-:slug(.*)', destination: '/pg/btm', permanent: true },
            { source: '/:prefix(pg|rent)/161-:slug(.*)', destination: '/pg/electronic-city', permanent: true },
            { source: '/:prefix(pg|rent)/294-:slug(.*)', destination: '/pg/indiranagar', permanent: true },
            { source: '/:prefix(pg|rent)/329-:slug(.*)', destination: '/pg/koramangala', permanent: true },
            { source: '/:prefix(pg|rent)/85-:slug(.*)', destination: '/pg/hsr-layout', permanent: true },
            { source: '/:prefix(pg|rent)/371-:slug(.*)', destination: '/pg/kadubeesanahalli', permanent: true },
        ];
    },
    async rewrites() {
        return [
            { source: '/api/v1/:path*', destination: 'http://127.0.0.1:8000/api/v1/:path*' },
        ];
    },
};

export default withBundleAnalyzer(nextConfig);
