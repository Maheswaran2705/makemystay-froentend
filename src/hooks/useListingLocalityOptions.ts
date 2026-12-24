import { useState, useEffect } from 'react';
import { propertyApi } from '@/lib/api';
import type { LocationAvailabilityItem } from '@/lib/api/properties';
import { findPgLocationForArea } from '@/data/pgLocations';
import { canonicalAreaName } from '@/lib/locationAliases';

export interface AreaInventoryCount {
    name: string;
    count: number;
    slug?: string;
}

/** Coverage of real data across the fetched inventory (used to keep hero claims truthful). */
export interface ListingInventoryStats {
    total: number;
    withVerifiedDate: number;
}

interface LocalityAggregate {
    areas: string[];
    areaCounts: AreaInventoryCount[];
    stats: ListingInventoryStats;
}

const localityCache = new Map<string, LocalityAggregate>();

function countForCategory(
    row: LocationAvailabilityItem,
    category: 'all' | 'pg' | 'rent' | 'buy' | 'plot',
): number {
    if (category === 'pg') return row.pg ?? 0;
    if (category === 'rent') return row.rent ?? (row.bhk ?? 0) + (row.rk ?? 0);
    if (category === 'buy') return row.buy ?? 0;
    if (category === 'plot') return row.plot ?? 0;
    return row.total ?? (row.pg ?? 0) + (row.bhk ?? 0) + (row.rk ?? 0);
}

function aggregateAvailability(
    rows: LocationAvailabilityItem[],
    category: 'all' | 'pg' | 'rent' | 'buy' | 'plot',
    seedArea?: string,
): LocalityAggregate {
    const countMap = new Map<string, { name: string; count: number; slug?: string }>();
    const stats: ListingInventoryStats = { total: 0, withVerifiedDate: 0 };

    for (const row of rows) {
        if (!row?.location) continue;
        stats.total += row.total ?? (row.pg ?? 0) + (row.bhk ?? 0) + (row.rk ?? 0);
        stats.withVerifiedDate += row.verified ?? 0;

        const count = countForCategory(row, category);
        if (count <= 0) continue;

        const rawHead = canonicalAreaName(row.location.split(',')[0]);
        if (rawHead.length <= 1 || rawHead === 'Unknown Location') continue;

        const canonical = findPgLocationForArea(rawHead);
        const displayName = canonical?.name ?? rawHead;
        const key = displayName.toLowerCase();
        const existing = countMap.get(key);
        if (existing) {
            existing.count += count;
        } else {
            countMap.set(key, {
                name: displayName,
                count,
                slug: canonical?.slug,
            });
        }
    }

    const areaCounts = Array.from(countMap.values())
        .filter((item) => item.count > 0)
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en-IN'));

    let areas = areaCounts.map((a) => a.name).sort((a, b) => a.localeCompare(b, 'en-IN'));
    if (seedArea?.trim()) {
        const s = seedArea.trim();
        if (!areas.some((x) => x.toLowerCase() === s.toLowerCase())) {
            areas = [s, ...areas];
        }
    }
    return { areas, areaCounts, stats };
}

/**
 * Distinct locality names, live listing counts, and verification coverage
 * derived directly from backend SQL aggregation (GET /realty/properties/location-availability).
 * Excludes areas with zero active listings.
 */
export function useListingLocalityOptions(
    seedArea?: string,
    category: 'all' | 'pg' | 'rent' | 'buy' | 'plot' = 'pg',
    citySlug = 'bangalore',
    enabled = true,
    initialAvailability?: LocationAvailabilityItem[] | null,
    initialAvailabilityCity?: string,
) {
    const cacheKey = `${category}::${citySlug}::${seedArea || ''}`;
    const canUseInitial = Boolean(
        initialAvailability &&
            initialAvailability.length > 0 &&
            (!initialAvailabilityCity || initialAvailabilityCity === citySlug),
    );
    const initialAggregated =
        !localityCache.has(cacheKey) && canUseInitial && initialAvailability
            ? aggregateAvailability(initialAvailability, category, seedArea)
            : undefined;
    const cached = localityCache.get(cacheKey) ?? initialAggregated;
    const [areas, setAreas] = useState<string[]>(cached?.areas ?? []);
    const [areaCounts, setAreaCounts] = useState<AreaInventoryCount[]>(cached?.areaCounts ?? []);
    const [stats, setStats] = useState<ListingInventoryStats | null>(cached?.stats ?? null);
    const [loading, setLoading] = useState(enabled && !cached);

    useEffect(() => {
        if (!enabled) {
            setLoading(false);
            return;
        }
        let cancelled = false;
        if (localityCache.has(cacheKey)) {
            const hit = localityCache.get(cacheKey)!;
            setAreas(hit.areas);
            setAreaCounts(hit.areaCounts);
            setStats(hit.stats);
            setLoading(false);
            return;
        }
        if (canUseInitial && initialAvailability) {
            const seeded = aggregateAvailability(initialAvailability, category, seedArea);
            localityCache.set(cacheKey, seeded);
            setAreas(seeded.areas);
            setAreaCounts(seeded.areaCounts);
            setStats(seeded.stats);
            setLoading(false);
            return;
        }

        (async () => {
            try {
                const rows = await propertyApi.getLocationAvailability(citySlug || 'bangalore', true);
                const aggregated = aggregateAvailability(rows, category, seedArea);
                localityCache.set(cacheKey, aggregated);
                if (!cancelled) {
                    setAreas(aggregated.areas);
                    setAreaCounts(aggregated.areaCounts);
                    setStats(aggregated.stats);
                }
            } catch {
                if (!cancelled) {
                    setAreas(seedArea ? [seedArea] : []);
                    setAreaCounts([]);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [cacheKey, seedArea, category, citySlug, enabled]);

    return { areas, areaCounts, stats, loading };
}
