import type { LocationAvailabilityItem } from '@/lib/api/properties';

interface ExcludedPropertyMeta {
    id: number;
    category: 'buy' | 'plot' | 'pg' | 'rent';
    propertyType: string;
    city: string;
    locationTokens: readonly string[];
    names: readonly string[];
    slugs: readonly string[];
}

/**
 * Test/seed properties removed from the public website (buy & plot seed listings).
 */
const EXCLUDED_PROPERTY_ENTRIES: readonly ExcludedPropertyMeta[] = [
    {
        id: 65,
        category: 'buy',
        propertyType: '2BHK',
        city: 'bangalore',
        locationTokens: ['electronic city', 'attibele', 'hosur road'],
        names: ['town park ( brooklyn) 2bhk', 'town park brooklyn 2bhk'],
        slugs: [
            '65-town-park-brooklyn-2bhk-electronic-city-bangalore',
            '65-town-park-brooklyn-2bhk-attibele-hosur-road-bangalore',
            'town-park-brooklyn-2bhk',
        ],
    },
    {
        id: 66,
        category: 'buy',
        propertyType: '2BHK',
        city: 'bangalore',
        locationTokens: ['nagavara', 'thanisandra'],
        names: ['dream garden 2bhk'],
        slugs: [
            '66-dream-garden-2bhk-nagavara-bangalore',
            '66-dream-garden-2bhk-off-thanisandra-main-road-bangalore',
            'dream-garden-2bhk',
        ],
    },
    {
        id: 67,
        category: 'buy',
        propertyType: '3BHK',
        city: 'bangalore',
        locationTokens: ['budigere cross', 'old madras road'],
        names: ['godrej woodscapes 3bhk'],
        slugs: [
            '67-godrej-woodscapes-3bhk-budigere-cross-old-madras-road-bangalore',
            'godrej-woodscapes-3bhk',
        ],
    },
    {
        id: 68,
        category: 'plot',
        propertyType: 'Plot',
        city: 'bangalore',
        locationTokens: ['upcoming development area'],
        names: ['premium residential plot'],
        slugs: [
            '68-premium-residential-plot-upcoming-development-area-bangalore',
            'premium-residential-plot',
        ],
    },
] as const;

export const EXCLUDED_PROPERTY_IDS: ReadonlySet<number> = new Set(
    EXCLUDED_PROPERTY_ENTRIES.map((e) => e.id),
);

const EXCLUDED_NAMES: ReadonlySet<string> = new Set(
    EXCLUDED_PROPERTY_ENTRIES.flatMap((e) => e.names.map((n) => n.toLowerCase().trim())),
);

const EXCLUDED_SLUGS: ReadonlySet<string> = new Set(
    EXCLUDED_PROPERTY_ENTRIES.flatMap((e) => e.slugs.map((s) => s.toLowerCase().trim())),
);

/** Returns true when a numeric/string property ID belongs to an excluded listing. */
export function isExcludedPropertyId(id: number | string | null | undefined): boolean {
    if (id == null || id === '') return false;
    const n = Number(id);
    return Number.isFinite(n) && EXCLUDED_PROPERTY_IDS.has(n);
}

/** Returns true when a property slug or URL segment identifies an excluded listing. */
export function isExcludedPropertySlug(slug: string | null | undefined): boolean {
    if (!slug || typeof slug !== 'string') return false;
    const clean = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    if (!clean) return false;
    if (EXCLUDED_SLUGS.has(clean)) return true;
    const idPrefix = clean.match(/^(\d+)(?:-|$)/);
    if (idPrefix?.[1] && isExcludedPropertyId(idPrefix[1])) {
        return true;
    }
    return false;
}

/** Returns true when a raw API row or mapped Property object is excluded. */
export function isExcludedProperty(
    item:
        | {
              id?: number | string | null;
              slug?: string | null;
              title?: string | null;
              property_name?: string | null;
          }
        | null
        | undefined,
): boolean {
    if (!item || typeof item !== 'object') return false;
    if (isExcludedPropertyId(item.id)) return true;
    if (isExcludedPropertySlug(item.slug)) return true;
    return false;
}

/** Filters out any excluded properties from a list. */
export function filterExcludedProperties<
    T extends { id?: number | string | null; slug?: string | null },
>(items: readonly T[]): T[] {
    return items.filter((item) => !isExcludedProperty(item));
}

/** Filters excluded property titles out of search autocomplete suggestions. */
export function isExcludedSuggestionName(name: string | null | undefined): boolean {
    if (!name || typeof name !== 'string') return false;
    return EXCLUDED_NAMES.has(name.trim().toLowerCase());
}

function entryMatchesCityScope(entry: ExcludedPropertyMeta, cityParam?: string): boolean {
    const raw = (cityParam || '').trim().toLowerCase();
    if (!raw || raw === 'all' || raw === 'bangalore' || raw === 'bengaluru') {
        return entry.city === 'bangalore';
    }
    return entry.locationTokens.some((tok) => raw.includes(tok) || tok.includes(raw));
}

function entryMatchesTypeScope(entry: ExcludedPropertyMeta, propertyType?: string): boolean {
    const raw = (propertyType || '').trim().toLowerCase();
    if (!raw || raw === 'all') return true;
    return entry.propertyType.toLowerCase() === raw;
}

/**
 * Adjusts `property_counts` returned by the backend so category tabs do not advertise
 * excluded test/seed properties.
 */
export function adjustPropertyCountsForExcluded(
    counts: Record<string, number> | undefined,
    query?: { city?: string; property_type?: string },
): Record<string, number> | undefined {
    if (!counts) return undefined;
    const next = { ...counts };

    let excludedBuy = 0;
    let excludedPlot = 0;
    for (const entry of EXCLUDED_PROPERTY_ENTRIES) {
        if (!entryMatchesCityScope(entry, query?.city)) continue;
        if (!entryMatchesTypeScope(entry, query?.property_type)) continue;
        if (entry.category === 'buy') excludedBuy += 1;
        else if (entry.category === 'plot') excludedPlot += 1;
    }

    const buyDelta = Math.min(next.buy ?? 0, excludedBuy);
    const plotDelta = Math.min(next.plot ?? 0, excludedPlot);
    if (typeof next.buy === 'number') {
        next.buy = Math.max(0, next.buy - buyDelta);
    }
    if (typeof next.plot === 'number') {
        next.plot = Math.max(0, next.plot - plotDelta);
    }
    if (typeof next.all === 'number') {
        next.all = Math.max(0, next.all - buyDelta - plotDelta);
    }

    return next;
}

/**
 * Adjusts the backend `total` count for excluded test/seed properties.
 * Uses `removedInBatch` plus any un-fetched buy/plot deltas when those categories are in scope.
 */
export function adjustTotalForExcluded(
    total: number,
    removedInBatch: number,
    query?: { category?: string; city?: string; property_type?: string },
    rawCounts?: Record<string, number>,
): number {
    if (!Number.isFinite(total) || total <= 0) return 0;

    let scopeDelta = 0;
    const cat = (query?.category || '').trim().toLowerCase();
    if ((!cat || cat === 'all' || cat === 'buy' || cat === 'plot') && rawCounts) {
        let excludedBuy = 0;
        let excludedPlot = 0;
        for (const entry of EXCLUDED_PROPERTY_ENTRIES) {
            if (!entryMatchesCityScope(entry, query?.city)) continue;
            if (!entryMatchesTypeScope(entry, query?.property_type)) continue;
            if (entry.category === 'buy') excludedBuy += 1;
            else if (entry.category === 'plot') excludedPlot += 1;
        }
        const buyDelta = !cat || cat === 'all' || cat === 'buy'
            ? Math.min(rawCounts.buy ?? 0, excludedBuy)
            : 0;
        const plotDelta = !cat || cat === 'all' || cat === 'plot'
            ? Math.min(rawCounts.plot ?? 0, excludedPlot)
            : 0;
        scopeDelta = buyDelta + plotDelta;
    }

    return Math.max(0, total - Math.max(removedInBatch, scopeDelta));
}

/**
 * Adjusts `location-availability` rows so areas that only exist because of excluded
 * buy/plot properties are omitted and mixed areas have accurate counts.
 */
export function adjustLocationAvailabilityForExcluded(
    rows: LocationAvailabilityItem[],
): LocationAvailabilityItem[] {
    const adjusted: LocationAvailabilityItem[] = [];

    for (const row of rows) {
        const loc = (row.location || '').trim().toLowerCase();
        if (!loc) continue;

        let buyToRemove = 0;
        let plotToRemove = 0;
        for (const entry of EXCLUDED_PROPERTY_ENTRIES) {
            if (entry.locationTokens.some((tok) => loc.includes(tok) || tok.includes(loc))) {
                if (entry.category === 'buy') buyToRemove += 1;
                else if (entry.category === 'plot') plotToRemove += 1;
            }
        }

        const buyDelta = Math.min(row.buy ?? 0, buyToRemove);
        const plotDelta = Math.min(row.plot ?? 0, plotToRemove);
        const delta = buyDelta + plotDelta;

        if (delta === 0) {
            adjusted.push(row);
            continue;
        }

        const nextTotal = Math.max(0, (row.total ?? 0) - delta);
        if (nextTotal <= 0) continue;

        adjusted.push({
            ...row,
            buy: typeof row.buy === 'number' ? Math.max(0, row.buy - buyDelta) : row.buy,
            plot: typeof row.plot === 'number' ? Math.max(0, row.plot - plotDelta) : row.plot,
            total: nextTotal,
            verified:
                typeof row.verified === 'number'
                    ? Math.min(nextTotal, Math.max(0, row.verified - delta))
                    : row.verified,
        });
    }

    return adjusted;
}
