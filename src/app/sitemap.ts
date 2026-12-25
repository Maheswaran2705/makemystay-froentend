import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/siteConfig';
import { LEGACY_PG_SLUG_REDIRECTS, PG_LOCATIONS } from '@/data/pgLocations';
import { BLOG_POSTS } from '@/data/blogPosts';
import { EXTRA_BLOG_LOCALITIES } from '@/lib/blog';
import { TECH_PARKS } from '@/data/techParks';
import { STATIC_410_GONE_PATHS } from '@/lib/seoPropertyRedirects';
import { SEO_212_GONE_PATHS, SEO_212_REDIRECTS } from '@/lib/seo212Rules';
import { EMPTY_PG_PAGES_KEEP_INDEXED, hasLocalityInventory } from '@/lib/server/localityInventory';
import { getPropertyDetailPath } from '@/lib/propertyRouting';
import { isExcludedProperty } from '@/lib/excludedProperties';
import {
    fetchLocalityRentPropertiesByTypeServer,
    fetchPropertiesServer,
    MIN_INDEXABLE_1RK_INVENTORY,
} from '@/lib/server/fetchPropertiesServer';
import { BackendUnavailableError } from '@/lib/server/backendErrors';

export const revalidate = 3600; // Revalidate every hour

/** Last known complete sitemap so a transient backend outage never publishes a partial/empty sitemap. */
let lastGoodSitemap: MetadataRoute.Sitemap | null = null;

const base = SITE_URL.replace(/\/+$/, '');

const EXCLUDED_EXACT_PATHS = new Set([
    '/pg-for-girls-in-bangalore',
    '/pg-for-boys-in-bangalore',
    '/blog/1bhk-for-rent-bangalore-guide-2026',
    '/blog/cheapest-areas-rent-1bhk-bangalore-2026',
]);

const DISALLOWED_PREFIXES = [
    '/_next/',
    '/api/',
    '/admin',
    '/login',
    '/quick-pay',
    '/wishlist',
    '/schedule-demo',
    '/rent/1bhk/',
    '/rent/2bhk/',
    '/rent/3bhk/',
    '/rent/flat/',
    '/rent/apartment/',
    '/rent/furnished/',
    '/rent/1rk/',
    '/rent/service-apartment/',
];

function isValidSitemapPath(rawPath: string): boolean {
    if (!rawPath || !rawPath.startsWith('/')) return false;
    // Exclude query parameters, fragments, spaces, and percent-encoded spaces
    if (/[?#=\s]/.test(rawPath) || /%20/i.test(rawPath)) return false;

    const clean = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
    const lower = clean.toLowerCase();
    let decoded = lower;
    try {
        decoded = decodeURIComponent(lower);
    } catch {
        return false;
    }

    if (/\s/.test(decoded)) return false;

    // Exclude all 410 Gone paths
    if (
        STATIC_410_GONE_PATHS.has(rawPath) ||
        STATIC_410_GONE_PATHS.has(clean) ||
        STATIC_410_GONE_PATHS.has(lower) ||
        STATIC_410_GONE_PATHS.has(decoded) ||
        SEO_212_GONE_PATHS.has(lower) ||
        SEO_212_GONE_PATHS.has(decoded)
    ) {
        return false;
    }

    // Exclude all 301 Redirect paths so sitemaps only contain canonical 200 URLs
    if (SEO_212_REDIRECTS[lower] || SEO_212_REDIRECTS[decoded]) {
        return false;
    }

    // Exclude internal/private/non-canonical/removed paths
    if (EXCLUDED_EXACT_PATHS.has(lower)) return false;
    if (DISALLOWED_PREFIXES.some((prefix) => lower.startsWith(prefix))) return false;
    if (lower.startsWith('/pg-in-')) return false;

    return true;
}

/** Hyderabad / Pune localities in PG_LOCATIONS (their hub pages stay in the sitemap). */
const NON_BANGALORE_LOCALITY_SLUGS = new Set(['hafeezpet', 'gachibowli', 'nanakramguda', 'kondapur', 'viman-nagar']);

const ONE_RK_TARGET_LOCALITIES = [
    'koramangala',
    'brookefield',
    'electronic-city',
    'marathahalli',
    'kadubeesanahalli',
    'hsr-layout',
    'jp-nagar',
    'jayanagar',
    'indiranagar',
    'halasuru',
    'aecs-layout',
    'btm',
    'whitefield',
    'bommanahalli',
    'mahadevapura',
    'hebbal',
    'beml-layout',
    'bellandur',
];

const TOP_BHK_LOCALITIES = [
    'whitefield',
    'marathahalli',
    'bellandur',
    'hsr-layout',
    'koramangala',
    'btm',
    'electronic-city',
    'indiranagar',
    'sarjapur-road',
    'hebbal',
    'jp-nagar',
    'jayanagar',
];

/**
 * Normalize and validate a date string for `<lastmod>` in sitemap.xml.
 * Returns strict ISO 8601 `YYYY-MM-DD` for valid calendar dates, or `undefined`
 * (safely omitting `<lastmod>`) when missing, malformed, or invalid.
 */
function normalizeSitemapLastMod(raw?: string | null): string | undefined {
    if (!raw || typeof raw !== 'string') return undefined;
    const trimmed = raw.trim();
    if (!trimmed) return undefined;

    // Fast path: strict YYYY-MM-DD
    const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnlyMatch) {
        const year = Number(dateOnlyMatch[1]);
        const month = Number(dateOnlyMatch[2]);
        const day = Number(dateOnlyMatch[3]);
        const d = new Date(Date.UTC(year, month - 1, day));
        if (
            !Number.isNaN(d.getTime()) &&
            d.getUTCFullYear() === year &&
            d.getUTCMonth() === month - 1 &&
            d.getUTCDate() === day
        ) {
            return trimmed;
        }
        return undefined;
    }

    // Parse full ISO timestamps (e.g. API `updated_at`) safely without throwing
    if (/^\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}/.test(trimmed)) {
        const d = new Date(trimmed);
        if (!Number.isNaN(d.getTime())) {
            return d.toISOString().slice(0, 10);
        }
    }

    return undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const seen = new Set<string>();
    const entries: MetadataRoute.Sitemap = [];

    const add = (
        path: string,
        changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
        priority: number,
        lastModified?: string,
    ) => {
        if (!isValidSitemapPath(path)) return;
        const normalized = path === '/' ? '/' : path.replace(/\/+$/, '');
        const url = normalized === '/' ? `${base}/` : `${base}${normalized}`;
        if (seen.has(url)) return;
        seen.add(url);
        // Only emit lastmod when we have a real, valid ISO 8601 date (YYYY-MM-DD)
        const safeLastMod = normalizeSitemapLastMod(lastModified);
        entries.push(
            safeLastMod
                ? { url, lastModified: safeLastMod, changeFrequency, priority }
                : { url, changeFrequency, priority },
        );
    };

    // 1. Core static & hub pages (all verified 200 canonical routes)
    add('/', 'daily', 1.0);
    add('/pg', 'daily', 0.95);
    add('/rent', 'daily', 0.95);
    add('/properties', 'daily', 0.9);
    add('/buy', 'weekly', 0.8);
    add('/pg/bangalore', 'daily', 0.95);
    add('/rent/bangalore', 'daily', 0.95);
    // Hyderabad / Pune hubs only when they have live listings (empty hubs are noindex).
    {
        const cityHubs: [string, 'pg' | 'rent'][] = [
            ['hyderabad', 'pg'], ['pune', 'pg'], ['hyderabad', 'rent'], ['pune', 'rent'],
        ];
        const checks = await Promise.all(
            cityHubs.map(async ([city, cat]) => {
                try {
                    return await hasLocalityInventory(city, cat);
                } catch {
                    return true;
                }
            }),
        );
        cityHubs.forEach(([city, cat], i) => {
            if (checks[i]) add(`/${cat}/${city}`, 'daily', 0.85);
        });
    }
    add('/buy/in/bangalore', 'weekly', 0.8);
    add('/plots/in/bangalore', 'weekly', 0.8);

    // 2. Category & feature landing pages
    add('/1bhk', 'daily', 0.9);
    add('/2bhk', 'daily', 0.9);
    add('/1rk-for-rent', 'daily', 0.85);
    add('/apartment-for-rent', 'daily', 0.85);
    add('/service-apartment-for-rent', 'weekly', 0.8);
    add('/flats-in-bangalore', 'weekly', 0.85);
    add('/pg-vs-flat-bangalore', 'monthly', 0.75);
    add('/pg-for-boys', 'daily', 0.85);
    add('/pg-for-girls', 'daily', 0.85);
    add('/pg-with-wifi', 'weekly', 0.8);
    add('/pg-with-food', 'weekly', 0.8);
    add('/pg-with-ac', 'weekly', 0.8);
    add('/pg-near-me', 'weekly', 0.8);
    add('/pg-single-room', 'weekly', 0.8);

    // 3. Locality PG, Rent, and Gender hubs — only areas with live listings (empty-area pages are
    //    noindex, so listing them here would send Google mixed signals). Fail open on API errors.
    const localityTargets = PG_LOCATIONS.filter((loc) => !LEGACY_PG_SLUG_REDIRECTS[loc.slug]);
    const inventory = new Map<string, { pg: boolean; rent: boolean }>();
    for (let i = 0; i < localityTargets.length; i += 6) {
        await Promise.all(
            localityTargets.slice(i, i + 6).map(async (loc) => {
                const check = async (cat: 'pg' | 'rent') => {
                    try {
                        return await hasLocalityInventory(loc.slug, cat);
                    } catch {
                        return true;
                    }
                };
                const [pg, rent] = await Promise.all([check('pg'), check('rent')]);
                inventory.set(loc.slug, { pg, rent });
            }),
        );
    }
    for (const loc of localityTargets) {
        const inv = inventory.get(loc.slug) ?? { pg: true, rent: true };
        // Boys/girls hubs for Hyderabad/Pune localities are thin duplicates of /pg/{slug}
        const genderHubs = !NON_BANGALORE_LOCALITY_SLUGS.has(loc.slug) && inv.pg;
        if (inv.pg || EMPTY_PG_PAGES_KEEP_INDEXED.has(loc.slug)) add(`/pg/${loc.slug}`, 'daily', 0.88);
        if (inv.rent) add(`/rent/${loc.slug}`, 'daily', 0.85);
        if (genderHubs) {
            add(`/pg-for-boys-in-${loc.slug}`, 'weekly', 0.8);
            add(`/pg-for-girls-in-${loc.slug}`, 'weekly', 0.8);
        }
    }

    // 4. BHK locality pages (/1bhk/[slug], /2bhk/[slug], /3bhk/[slug])
    // Include /1bhk and /2bhk only when exact matching inventory > 0 (fail open on API error).
    const validLocBySlug = new Map(PG_LOCATIONS.map((l) => [l.slug, l]));
    const bhkTargets = TOP_BHK_LOCALITIES.map((slug) => validLocBySlug.get(slug)).filter(
        (loc): loc is NonNullable<typeof loc> => Boolean(loc),
    );
    const bhkConcurrency = 4;
    for (let i = 0; i < bhkTargets.length; i += bhkConcurrency) {
        const batch = bhkTargets.slice(i, i + bhkConcurrency);
        const results = await Promise.all(
            batch.map(async (loc) => {
                let has1Bhk = true;
                let has2Bhk = true;
                try {
                    const res1 = await fetchLocalityRentPropertiesByTypeServer(loc.name, '1BHK');
                    has1Bhk = res1.items.length > 0;
                } catch {
                    has1Bhk = true; // Fail open on API error
                }
                try {
                    const res2 = await fetchLocalityRentPropertiesByTypeServer(loc.name, '2BHK');
                    has2Bhk = res2.items.length > 0;
                } catch {
                    has2Bhk = true; // Fail open on API error
                }
                let has3Bhk = true;
                try {
                    has3Bhk = (await fetchLocalityRentPropertiesByTypeServer(loc.name, '3BHK')).items.length > 0;
                } catch {
                    has3Bhk = true; // Fail open on API error
                }
                return { slug: loc.slug, has1Bhk, has2Bhk, has3Bhk };
            }),
        );
        for (const { slug, has1Bhk, has2Bhk, has3Bhk } of results) {
            if (has1Bhk) add(`/1bhk/${slug}`, 'daily', 0.85);
            if (has2Bhk) add(`/2bhk/${slug}`, 'daily', 0.85);
            if (has3Bhk) add(`/3bhk/${slug}`, 'weekly', 0.8);
        }
    }

    // 4b. 1RK locality pages (/1rk/[slug])
    // Include /1rk/[slug] only when exact matching 1RK inventory >= MIN_INDEXABLE_1RK_INVENTORY (fail open on API error).
    const oneRkTargets = ONE_RK_TARGET_LOCALITIES.map((slug) => validLocBySlug.get(slug)).filter(
        (loc): loc is NonNullable<typeof loc> => Boolean(loc),
    );
    for (let i = 0; i < oneRkTargets.length; i += bhkConcurrency) {
        const batch = oneRkTargets.slice(i, i + bhkConcurrency);
        const results = await Promise.all(
            batch.map(async (loc) => {
                let hasIndexable1Rk = true;
                try {
                    const res1Rk = await fetchLocalityRentPropertiesByTypeServer(loc.name, '1RK');
                    hasIndexable1Rk = res1Rk.items.length >= MIN_INDEXABLE_1RK_INVENTORY;
                } catch {
                    hasIndexable1Rk = true; // Fail open on API error
                }
                return { slug: loc.slug, hasIndexable1Rk };
            }),
        );
        for (const { slug, hasIndexable1Rk } of results) {
            if (hasIndexable1Rk) add(`/1rk/${slug}`, 'daily', 0.85);
        }
    }

    // 5. Tech park & office pages
    for (const tp of TECH_PARKS) {
        if (tp.path) add(`/${tp.path.replace(/^\/+/, '')}`, 'weekly', 0.8);
    }
    // /office/* now redirects to the matching /pg-near-* page, so it is not listed here.

    // 6. Blog posts
    add('/blog', 'weekly', 0.8);
    for (const post of BLOG_POSTS) {
        // A post never edited was last modified when it was published
        if (post.slug) add(`/blog/${post.slug}`, 'monthly', 0.8, post.updatedAt ?? post.publishedAt);
    }

    for (const loc of EXTRA_BLOG_LOCALITIES) {
        add(`/blog/best-pg-in-${loc}`, 'monthly', 0.7);
        add(`/blog/area-guide-${loc}`, 'monthly', 0.7);
    }

    // 7. Static informational pages
    add('/about', 'monthly', 0.6);
    add('/contact-us', 'monthly', 0.6);
    add('/faq', 'monthly', 0.7);
    add('/how-we-verify', 'monthly', 0.7);
    add('/for-owners', 'monthly', 0.7);
    add('/research', 'monthly', 0.7);
    add('/reports', 'monthly', 0.7);
    add('/statistics', 'monthly', 0.7);

    // 8. Dynamic individual listings from database/API -> canonical /property/[slug]
    try {
        const first = await fetchPropertiesServer({ is_available: true, limit: 500, skip: 0 }, 8000);
        const allItems = [...first.items];
        let skip = first.items.length;
        while (first.total > allItems.length && skip < first.total && skip < 2000) {
            const nextBatch = await fetchPropertiesServer(
                { is_available: true, limit: 500, skip },
                8000,
            );
            if (nextBatch.items.length === 0) break;
            allItems.push(...nextBatch.items);
            skip += nextBatch.items.length;
        }
        for (const prop of allItems) {
            if (prop.is_available === false || isExcludedProperty(prop)) continue;
            const detailPath = getPropertyDetailPath(prop);
            if (
                detailPath.startsWith('/pg/') ||
                detailPath.startsWith('/rent/') ||
                detailPath.startsWith('/property/')
            ) {
                const updated = (prop as { updated_at?: string }).updated_at;
                add(detailPath, 'daily', 0.85, updated);
            }
        }
    } catch (err) {
        // Never publish an empty or partial sitemap when the backend API is unreachable.
        if (lastGoodSitemap && lastGoodSitemap.length > 0) {
            return lastGoodSitemap;
        }
        throw new BackendUnavailableError('Cannot generate complete sitemap while backend is unreachable', err);
    }

    if (entries.length > 0) {
        lastGoodSitemap = entries;
    }
    return entries;
}
