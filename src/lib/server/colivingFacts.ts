import { cache } from 'react';
import type { Property } from '@/types/api';
import { fetchPropertiesServer } from '@/lib/server/fetchPropertiesServer';
import { computePgLocalityStats, type PgLocalityStats } from '@/lib/listingInventoryStats';
import { isColivingProperty, type ColivingFacts } from '@/lib/coliving';

export interface ColivingLocalityData extends ColivingFacts {
    items: Property[];
    stats: PgLocalityStats;
    /** All available PG listings in the area (coliving and other PGs), newest first. */
    allItems: Property[];
    totalPg: number;
}

/**
 * Live coliving listings for an area (or "Bangalore" for the whole city), with stats.
 * Returns null when the listings API is unavailable so callers never noindex on an outage.
 */
export const loadColivingLocality = cache(async function loadColivingLocality(cityName: string): Promise<ColivingLocalityData | null> {
    const now = new Date();
    const items: Property[] = [];
    try {
        for (let skip = 0; skip < 400; skip += 100) {
            const page = await fetchPropertiesServer({ category: 'pg', city: cityName, is_available: true, limit: 100, skip, sort_by: 'newest' });
            items.push(...page.items);
            if (page.items.length < 100 || items.length >= page.total) break;
        }
    } catch {
        return null;
    }
    const coliving = items.filter((p) => p && isColivingProperty(p));
    const stats = computePgLocalityStats(coliving, coliving.length);
    return {
        items: coliving,
        stats,
        allItems: items,
        totalPg: items.length,
        count: coliving.length,
        minPrice: stats.minPrice,
        medianPrice: stats.medianPrice != null && stats.pricedCount >= 3 ? Math.round(stats.medianPrice / 50) * 50 : null,
        updatedIso: now.toISOString(),
    };
});
