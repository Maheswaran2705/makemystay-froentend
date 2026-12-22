import { findPgLocationForArea } from '@/data/pgLocations';
import { canonicalAreaName } from '@/lib/locationAliases';
import { parsePropertyPriceInr } from '@/lib/listingPageUtils';
import { getPropertyDetailPath } from '@/lib/propertyRouting';
import type { Property } from '@/types/api';

export interface HomeMosaicPhoto {
    url: string;
    alt: string;
    href: string;
}

export interface HomePgStats {
    /** Count of active Bangalore PG listings with a valid positive starting price. */
    count: number;
    /** Total active Bangalore PG listings inspected. */
    totalActivePgs: number;
    minRentInr: number | null;
    medianRentInr: number | null;
    wifiCount: number;
    foodCount: number;
    lastUpdatedLabel: string;
}

/** One neighbourhood tile in the homepage "Browse by area" section. */
export interface HomeAreaTile {
    name: string;
    slug: string;
    href: string;
    pgCount: number;
    flatCount: number;
    /** Lowest PG starting rent in the area (INR / month), when known. */
    minPgRentInr: number | null;
    /** A real listing photo from this area. */
    photoUrl: string;
    photoAlt: string;
}

export interface HomeInventorySummary {
    totalListings: number;
    pgCount: number;
    flatCount: number;
    areaCount: number;
    mosaicPhotos: HomeMosaicPhoto[];
    pgStats: HomePgStats | null;
    tokenEnabledCount: number;
    areaTiles: HomeAreaTile[];
}

const PREFERRED_AREA_TILE_PROPERTY_ID: Record<string, number> = {
    marathahalli: 3, // Chap & dona coliving
    whitefield: 188, // We Live coliving pg
    btm: 153, // Orchid House
    'hsr-layout': 184, // PALMORA PREMIUM GENTS PG
    'sarjapur-road': 148, // Mariyas living coliving pg
    'aecs-layout': 241, // VSR dweel coliving pg
    'electronic-city': 139, // Brindavanam Coliving Spaces
};

function isRealListingPhoto(url: string | undefined): url is string {
    if (!url || !url.trim()) return false;
    const lower = url.toLowerCase();
    return (
        !lower.includes('images.unsplash.com') &&
        !lower.includes('default-property') &&
        !lower.includes('placeholder')
    );
}

function resolvePgStartingPriceInr(prop: Property): number | null {
    const candidates = [
        prop.starting_price,
        prop.triple_price,
        prop.double_price,
        prop.single_price,
        prop.private_price,
    ].filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0);
    if (candidates.length > 0) {
        return Math.min(...candidates);
    }
    return parsePropertyPriceInr(prop.price);
}

function formatDateEnIn(ms: number): string {
    return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
    }).format(new Date(ms));
}

function timestampMs(raw: string | undefined): number {
    if (!raw) return 0;
    const t = new Date(raw).getTime();
    return Number.isFinite(t) ? t : 0;
}

/**
 * Computes real homepage intro, mosaic, and FAQ stats strictly from live API inventory.
 */
export function buildHomeInventorySummary(
    items: Property[],
    totalFromApi: number,
    propertyCounts?: Record<string, number>,
): HomeInventorySummary {
    const activeItems = items.filter((p) => p && p.is_available !== false);

    const totalListings =
        typeof propertyCounts?.all === 'number' && propertyCounts.all > 0
            ? propertyCounts.all
            : totalFromApi > 0
              ? totalFromApi
              : activeItems.length;

    const pgItems = activeItems.filter((p) => p.category === 'pg');
    const rentItems = activeItems.filter((p) => p.category === 'rent');

    const pgCount =
        typeof propertyCounts?.pg === 'number' && propertyCounts.pg > 0
            ? propertyCounts.pg
            : pgItems.length;

    const flatCount =
        typeof propertyCounts?.rent === 'number' && propertyCounts.rent > 0
            ? propertyCounts.rent
            : rentItems.length;

    const areaKeys = new Set<string>();
    for (const prop of activeItems) {
        const loc = typeof prop.location === 'string' ? prop.location.trim() : '';
        if (!loc) continue;
        const head = canonicalAreaName(loc.split(',')[0]);
        if (!head) continue;
        const canonical = findPgLocationForArea(head);
        areaKeys.add((canonical?.slug || canonical?.name || head).toLowerCase());
    }

    // Pool of newest verified listings with distinct real cover photos (rotated in 4-card batches on HomeIntro)
    const MOSAIC_POOL_LIMIT = 40;
    const verifiedSorted = activeItems
        .filter((p) => Boolean(p.last_verified_at))
        .sort(
            (a, b) =>
                (timestampMs(b.last_verified_at) || timestampMs(b.created_at)) -
                (timestampMs(a.last_verified_at) || timestampMs(a.created_at)),
        );

    const mosaicPhotos: HomeMosaicPhoto[] = [];
    const usedUrls = new Set<string>();
    const usedIds = new Set<number | string>();
    for (const prop of verifiedSorted) {
        if (mosaicPhotos.length >= MOSAIC_POOL_LIMIT) break;
        if (usedIds.has(prop.id)) continue;
        const candidates = [
            ...(Array.isArray(prop.images) ? prop.images : []),
            prop.image,
        ];
        const validUrl = candidates.find(
            (u): u is string => isRealListingPhoto(u) && !usedUrls.has(u),
        );
        if (!validUrl) continue;
        usedUrls.add(validUrl);
        usedIds.add(prop.id);
        mosaicPhotos.push({
            url: validUrl,
            alt: `${prop.title} in ${prop.location || 'Bangalore'}`,
            href: getPropertyDetailPath(prop),
        });
    }

    // PG rent & amenity stats
    const pgPrices: number[] = [];
    let wifiCount = 0;
    let foodCount = 0;
    let latestUpdateMs = 0;

    for (const prop of pgItems) {
        const p = resolvePgStartingPriceInr(prop);
        if (p !== null && p > 0) pgPrices.push(p);
        if (prop.wifi) wifiCount += 1;
        if (prop.food) foodCount += 1;
        const t = Math.max(
            timestampMs(prop.last_verified_at),
            timestampMs(prop.updated_at),
            timestampMs(prop.created_at),
        );
        if (t > latestUpdateMs) latestUpdateMs = t;
    }

    pgPrices.sort((a, b) => a - b);
    const minRentInr = pgPrices.length > 0 ? pgPrices[0] : null;
    const medianRentInr =
        pgPrices.length > 0
            ? pgPrices.length % 2 === 1
                ? pgPrices[Math.floor(pgPrices.length / 2)]
                : Math.round(
                      (pgPrices[pgPrices.length / 2 - 1] + pgPrices[pgPrices.length / 2]) / 2,
                  )
            : null;

    const pgStats: HomePgStats | null =
        pgItems.length > 0
            ? {
                  count: pgPrices.length,
                  totalActivePgs: pgItems.length,
                  minRentInr,
                  medianRentInr,
                  wifiCount,
                  foodCount,
                  lastUpdatedLabel: formatDateEnIn(latestUpdateMs || Date.now()),
              }
            : null;

    const tokenEnabledCount = activeItems.filter((p) => p.token_amount != null).length;

    // "Browse by area" tiles: busiest areas, each with a real listing photo from that area.
    const areaMap = new Map<
        string,
        { name: string; slug: string; pgCount: number; flatCount: number; minPg: number | null; photos: { url: string; alt: string; score: number }[] }
    >();
    for (const prop of activeItems) {
        const head = (typeof prop.location === 'string' ? prop.location : '').split(',')[0].trim();
        if (head.length <= 1) continue;
        const loc = findPgLocationForArea(head);
        if (!loc?.slug) continue;
        const entry =
            areaMap.get(loc.slug) ??
            { name: loc.name, slug: loc.slug, pgCount: 0, flatCount: 0, minPg: null, photos: [] };
        if (prop.category === 'pg') {
            entry.pgCount += 1;
            const price = resolvePgStartingPriceInr(prop);
            if (price !== null && price > 0) entry.minPg = entry.minPg === null ? price : Math.min(entry.minPg, price);
        } else if (prop.category === 'rent') {
            entry.flatCount += 1;
        }
        const photo = [prop.image, ...(Array.isArray(prop.images) ? prop.images : [])].find(isRealListingPhoto);
        if (photo) {
            const isPreferred = PREFERRED_AREA_TILE_PROPERTY_ID[loc.slug] === Number(prop.id);
            // Prefer pinned area showcase property first, then verified PG photos.
            const score = (isPreferred ? 100 : 0) + (prop.last_verified_at ? 2 : 0) + (prop.category === 'pg' ? 1 : 0);
            entry.photos.push({ url: photo, alt: `${prop.title} in ${loc.name}`, score });
        }
        areaMap.set(loc.slug, entry);
    }
    const usedTilePhotos = new Set<string>();
    const areaTiles: HomeAreaTile[] = [...areaMap.values()]
        .filter((a) => a.pgCount + a.flatCount > 0 && a.photos.length > 0)
        .sort((a, b) => b.pgCount + b.flatCount - (a.pgCount + a.flatCount))
        .slice(0, 9)
        .map((a) => {
            const photo =
                [...a.photos].sort((x, y) => y.score - x.score).find((ph) => !usedTilePhotos.has(ph.url)) ?? a.photos[0];
            usedTilePhotos.add(photo.url);
            return {
                name: a.name,
                slug: a.slug,
                href: a.pgCount > 0 ? `/pg/${a.slug}` : `/rent/${a.slug}`,
                pgCount: a.pgCount,
                flatCount: a.flatCount,
                minPgRentInr: a.minPg,
                photoUrl: photo.url,
                photoAlt: photo.alt,
            };
        });

    return {
        totalListings,
        pgCount,
        flatCount,
        areaCount: areaKeys.size,
        mosaicPhotos: mosaicPhotos.length >= 4 ? mosaicPhotos : [],
        pgStats,
        tokenEnabledCount,
        areaTiles,
    };
}
