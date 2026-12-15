import pgLocations from '@/data/pg-locations.json';

/** Longest-first so `koramangala-4th-block` wins over `koramangala`. */
const PG_LOCALITY_SLUGS = [...pgLocations.map((r) => r.slug)].sort((a, b) => b.length - a.length);

/**
 * Static 301 Permanent Redirect map for known removed/renamed property URLs.
 * Populate this from your SEO audit CSV for Priority 1 & Priority 2 URLs.
 */
export const STATIC_301_REDIRECTS: Record<string, string> = {
    // Example old property / plot URLs
    '68-premium-residential-plot-upcoming-development-area-bangalore': '/property/68-premium-residential-plot-upcoming-development-area-bangalore',
    'pro4-laavish': '/property/167-pro4-laavish-pg-marathahalli-bangalore',
    'silver-storm': '/property/156-silver-storm-1bhk-btm-layout-bangalore',
    'orchid-house': '/property/153-orchid-house-pg-btm-layout-bangalore',
    'urban-living-coliving-pg-marathahalli': '/property/277-urban-living-coliving-pg-marathahalli-bangalore',
    'pg-for-boys-in-magadi-road': '/pg/rajajinagar',
};

/**
 * Static 410 Gone set for truly deleted/invalid URLs.
 * Populate this from your SEO audit CSV for Priority 4 removed pages.
 */
export const STATIC_410_GONE_PATHS: Set<string> = new Set([
    '/rent/undefined',
    '/undefined',
    '/pg/undefined',
    '/property/undefined',
    '/properties/undefined',
    '/coliving-in-btm',
    '/coliving-in-koramangala',
    '/coliving-in-marathahalli',
    '/coliving-in-mahadevapura',
    '/coliving-in-electronic-city',
    '/blog/1bhk-for-rent-bangalore-guide-2026',
    // Dead URLs from Google Search Console — 404 audit (Nov 2026)
    '/pg/7-hills-1rk-marathahalli-bangalore',
    '/pg/baner',
    '/pg/bilekahalli-under-15000',
    '/pg/kharadi',
    '/pg/madhapur',
    '/pg/madhapur-under-10000',
    '/pg/munnekolala',
    '/pg/nagawara-under-10000',
    '/pg/sgr-enclave',
    '/pg/urban-living',
    '/pg-for-boys-in-baner',
    '/pg-for-boys-in-mysore-road',
    '/pg-for-boys-in-nayandahalli',
    '/pg-for-girls-in-hebbal-kempapura',
    '/pg-for-girls-in-hinjewadi',
    '/pg-for-girls-in-hitech-city',
    '/pg-for-girls-in-kaikondrahalli',
    '/pg-for-girls-in-koramangala-4th-block',
    '/pg-for-girls-in-madhapur',
    '/pg-for-girls-in-mysore-road',
    '/pg-for-girls-in-richmond-town',
    '/pg-for-girls-in-tumkur-road',
    '/pg-for-girls-in-wakad',
    '/pg-in-madhapur-under-10000',
    '/rent/cv raman nagar',
    '/rent/cv%20raman%20nagar',
    // GSC 404 audit (4 Dec 2026): deleted listings and areas with no listings
    '/%24',
    '/$',
    '/pg/161-sri-latha-pg-for-co-live-electronic-city-bangalore',
    '/pg/161-sri-latha-pg-for-co-live-electronic-city-phase-1',
    '/pg/161-sri-latha-pg-for-co-live-electronic-city-phase-1-bangalore',
    '/rent/161-sri-latha-pg-for-co-live-electronic-city-phase-1-bangalore',
    '/pg/329-your-shell-pg-koramangala-bangalore',
    '/rent/329-your-shell-pg-koramangala-bangalore',
    '/property/your-shell-pg-koramangala',
    '/pg/154-nesto-amigos-co-living-pg-btm-layout-bangalore',
    '/pg/154-nesto-amigos-co-living-pg-btm-bangalore',
    '/rent/154-nesto-amigos-co-living-pg-btm-bangalore',
    '/pg/85-nesto-aloha-coliving-pg-hsr-layout-bangalore',
    '/rent/85-nesto-aloha-coliving-pg-hsr-layout-bangalore',
    '/pg/294-slv-cozy-corner-living-pg-indiranagar-bangalore',
    '/pg/294-slv-cozy-corner-living-pg-new-thippasandra-bangalore',
    '/rent/294-slv-cozy-corner-living-pg-new-thippasandra-bangalore',
    '/pg/371-spectra-loft-pg-kadubeesanahalli-bangalore',
    '/rent/364-ultra-luxury-hsr-penthouse-updated-3bhk-layout-bangalore',
    '/rent/365-ultra-luxury-hsr-penthouse-updated-3bhk-layout-bangalore',
    '/rent/298-ekta-homes-1-1bhk-chikkakannalli-bangalore',
    '/pg/hitech-city',
    '/pg-for-boys-in-hitech-city',
    '/pg-for-girls-in-baner',
    '/pg-for-girls-in-kasavanahalli',
    '/pg-for-girls-in-sanjay-nagar',
    '/pg-for-boys-in-sanjay-nagar',
    '/pg-for-boys-in-mathikere',
    '/pg-for-boys-in-munnekolala',
    '/pg-in-mathikere-under-15000',
    '/pg-in-nayandahalli-under-10000',
    '/pg-in-richmond-town-under-10000',
    '/properties/in/nanakramguda',
    '/properties/in/hafeezpet',
]);

/**
 * Infer `/pg/{locality}` hub from a property slug segment (e.g. `202-foo-pg-marathahalli`).
 */
export function inferPgLocalityHubFromPropertySlug(slugParam: string | undefined): string | null {
    if (!slugParam) return null;
    const tail = slugParam.replace(/^\d+-/, '').toLowerCase();
    if (!tail) return null;
    for (const locSlug of PG_LOCALITY_SLUGS) {
        if (tail.includes(locSlug)) {
            return `/pg/${locSlug}`;
        }
    }
    return null;
}

/** Static 301 map for known removed listings (extend as needed). */
export function getStaticPgPropertyRedirect(slugParam: string): string | null {
    const key = slugParam.toLowerCase();
    return STATIC_301_REDIRECTS[key] ?? null;
}

/**
 * Smart redirect resolver for missing or removed properties.
 * Returns a 301 replacement destination ONLY when there is a clear equivalent replacement
 * (e.g. same property moved, category renamed, or explicit map entry).
 * Returns `null` if no meaningful replacement exists, allowing 410 Gone / 404 handling.
 */
export function resolveMissingPropertyRedirect(
    _category: 'pg' | 'rent' | 'property' | 'properties',
    slugParam: string
): string | null {
    const key = (slugParam || '').toLowerCase().trim();

    // 1. Check explicit static 301 map (e.g., property moved, category renamed, locality renamed)
    const explicit = STATIC_301_REDIRECTS[key];
    if (explicit) return explicit;

    // 2. We do NOT automatically redirect missing properties to broad city hubs (/properties/bangalore)
    // to avoid soft 404s. If no explicit replacement exists, return null so the system
    // can return 410 Gone (if in STATIC_410_GONE_PATHS) or 404 Not Found.
    return null;
}

