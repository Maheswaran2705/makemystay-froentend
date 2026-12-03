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
        ];
    },
    async rewrites() {
        return [
            { source: '/api/v1/:path*', destination: 'http://127.0.0.1:8000/api/v1/:path*' },
        ];
    },
};

export default withBundleAnalyzer(nextConfig);
