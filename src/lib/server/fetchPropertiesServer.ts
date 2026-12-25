import { cache } from 'react';
import { api } from '@/lib/api/client';
import { BackendUnavailableError, isBackendUnavailableError } from '@/lib/server/backendErrors';
import {
    mapRealtyToProperty,
    normalizePropertyListResponse,
    REALTY_PATH,
    type LocationAvailabilityItem,
} from '@/lib/api/properties';
import {
    CURATED_PG_PROPERTY_IDS,
    mergeCuratedFirstPgProperties,
} from '@/lib/curatedPgListings';
import {
    adjustLocationAvailabilityForExcluded,
    adjustPropertyCountsForExcluded,
    adjustTotalForExcluded,
    isExcludedProperty,
    isExcludedPropertyId,
} from '@/lib/excludedProperties';
import type { Property, RealtyProperty } from '@/types/api';

export interface ServerPropertyQuery {
    skip?: number;
    limit?: number;
    category?: string;
    property_type?: string;
    listing_type?: string;
    is_available?: boolean;
    search?: string;
    exclude_property_type?: string;
    min_price?: number;
    max_price?: number;
    city?: string;
    sort_by?: string;
    gender?: string;
    sharing?: string;
    furnishing?: string;
    wifi?: boolean;
    food?: boolean;
    ac?: boolean;
}

/**
 * Server-side property list fetcher using REALTY_PATH, normalizePropertyListResponse, and a timeout.
 * Throws on network/API failure so Next.js ISR/SSG never caches an empty fallback page.
 */
export async function fetchPropertiesServer(
    params: ServerPropertyQuery = {},
    timeoutMs = 8000,
): Promise<{ items: Property[]; total: number; propertyCounts?: Record<string, number> }> {
    const queryParams = new URLSearchParams();
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params.category) queryParams.append('category', params.category);
    if (params.property_type) queryParams.append('property_type', params.property_type);
    if (params.listing_type) queryParams.append('listing_type', params.listing_type);
    if (params.is_available !== undefined) queryParams.append('is_available', params.is_available.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.exclude_property_type) queryParams.append('exclude_property_type', params.exclude_property_type);
    if (params.min_price !== undefined) queryParams.append('min_price', params.min_price.toString());
    if (params.max_price !== undefined) queryParams.append('max_price', params.max_price.toString());
    if (params.city) queryParams.append('city', params.city);
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);
    if (params.gender) queryParams.append('gender', params.gender);
    if (params.sharing) queryParams.append('sharing', params.sharing);
    if (params.furnishing) queryParams.append('furnishing', params.furnishing);
    if (params.wifi !== undefined) queryParams.append('wifi', params.wifi.toString());
    if (params.food !== undefined) queryParams.append('food', params.food.toString());
    if (params.ac !== undefined) queryParams.append('ac', params.ac.toString());

    let response: unknown;
    let lastError: unknown;
    for (let attempt = 0; attempt <= 1; attempt++) {
        try {
            response = await api.get<unknown>(REALTY_PATH, {
                params: queryParams,
                timeout: timeoutMs,
            });
            lastError = undefined;
            break;
        } catch (err) {
            lastError = err;
            if (attempt === 0 && isBackendUnavailableError(err)) {
                await new Promise((r) => setTimeout(r, 250));
                continue;
            }
            if (isBackendUnavailableError(err)) {
                throw new BackendUnavailableError('Backend property list endpoint is temporarily unavailable', err);
            }
            throw err;
        }
    }
    if (lastError) {
        throw new BackendUnavailableError('Backend property list endpoint is temporarily unavailable', lastError);
    }

    const isValidPayload =
        Array.isArray(response) ||
        (response !== null &&
            typeof response === 'object' &&
            (Array.isArray((response as Record<string, unknown>).items) ||
                Array.isArray((response as Record<string, unknown>).properties) ||
                Array.isArray((response as Record<string, unknown>).results)));

    if (!isValidPayload) {
        throw new Error('[fetchPropertiesServer] Invalid or non-JSON property list response from backend');
    }

    const { rows, total: rawTotal } = normalizePropertyListResponse(response);
    const rawPropertyCounts =
        !Array.isArray(response) &&
        response &&
        typeof response === 'object' &&
        (response as Record<string, unknown>).property_counts &&
        typeof (response as Record<string, unknown>).property_counts === 'object'
            ? ((response as Record<string, unknown>).property_counts as Record<string, number>)
            : undefined;
    const items: Property[] = [];
    let removedCount = 0;
    for (const row of rows) {
        if (isExcludedProperty(row as RealtyProperty)) {
            removedCount += 1;
            continue;
        }
        try {
            const mapped = mapRealtyToProperty(row as RealtyProperty);
            if (isExcludedProperty(mapped)) {
                removedCount += 1;
                continue;
            }
            items.push(mapped);
        } catch (e) {
            console.warn('[fetchPropertiesServer] Skipping malformed property row:', e);
        }
    }

    const propertyCounts = adjustPropertyCountsForExcluded(rawPropertyCounts, {
        city: params.city,
        property_type: params.property_type,
    });
    const total = adjustTotalForExcluded(
        rawTotal,
        removedCount,
        {
            category: params.category,
            city: params.city,
            property_type: params.property_type,
        },
        rawPropertyCounts,
    );

    return { items, total, propertyCounts };
}

/**
 * Best-effort server fetch for a single property by ID (returns null on failure
 * so optional spotlight blocks never break SSR/ISR).
 */
export async function fetchPropertyByIdServer(
    id: number | string,
    timeoutMs = 8000,
): Promise<Property | null> {
    if (isExcludedPropertyId(id)) return null;
    try {
        const res = await api.get<RealtyProperty>(`${REALTY_PATH}/${id}`, {
            timeout: timeoutMs,
        });
        if (!res || res.id == null) return null;
        const mapped = mapRealtyToProperty(res);
        return isExcludedProperty(mapped) ? null : mapped;
    } catch {
        return null;
    }
}

/**
 * Server-side fetcher for the PG listing page: returns the 16 priority properties first
 * in exact order, followed by all remaining Bangalore PG properties.
 */
export async function fetchCuratedPgPropertiesServer(
    timeoutMs = 8000,
): Promise<{ items: Property[]; total: number; propertyCounts?: Record<string, number> }> {
    const first = await fetchPropertiesServer(
        {
            city: 'bangalore',
            is_available: true,
            limit: 500,
            skip: 0,
            sort_by: 'newest',
        },
        timeoutMs,
    );

    const allItems: Property[] = [...first.items];
    let skip = first.items.length;
    while (first.total > allItems.length && skip < first.total && skip < 2000) {
        const nextBatch = await fetchPropertiesServer(
            {
                city: 'bangalore',
                is_available: true,
                limit: 500,
                skip,
                sort_by: 'newest',
            },
            timeoutMs,
        );
        if (nextBatch.items.length === 0) break;
        allItems.push(...nextBatch.items);
        skip += nextBatch.items.length;
    }

    const foundIds = new Set(allItems.map((p) => Number(p.id)));
    const missingIds = CURATED_PG_PROPERTY_IDS.filter((id) => !foundIds.has(id));
    if (missingIds.length > 0) {
        const extras = await Promise.allSettled(
            missingIds.map((id) => api.get<RealtyProperty>(`${REALTY_PATH}/${id}`, { timeout: timeoutMs })),
        );
        for (const res of extras) {
            if (res.status === 'fulfilled' && res.value && res.value.id != null) {
                try {
                    allItems.push(mapRealtyToProperty(res.value));
                } catch {
                    // Skip malformed fallback item
                }
            }
        }
    }

    const items = mergeCuratedFirstPgProperties(allItems);
    const propertyCounts = first.propertyCounts
        ? { ...first.propertyCounts, pg: items.length }
        : { pg: items.length };

    return {
        items,
        total: items.length,
        propertyCounts,
    };
}

/** Minimum exact available 1RK listings required for a `/1rk/[slug]` page to be indexed & included in sitemap. */
export const MIN_INDEXABLE_1RK_INVENTORY = 1;

/**
 * Server-side fetcher for locality & city rental category pages (`/1bhk/[slug]`, `/2bhk/[slug]`, `/1rk/[slug]`, `/1rk-for-rent`):
 * paginates through all available rental listings (avoiding arbitrary `limit: 24` truncation),
 * strictly filters to the exact requested property type (excluding combined/unverified types such as `1 & 2 BHK`),
 * and deduplicates identical calls within a single SSR request via React `cache()`.
 */
export const fetchLocalityRentPropertiesByTypeServer = cache(async function fetchLocalityRentPropertiesByTypeServerImpl(
    city: string,
    propertyType: '1BHK' | '2BHK' | '3BHK' | '1RK',
    timeoutMs = 15000,
): Promise<{ items: Property[]; total: number; propertyCounts?: Record<string, number> }> {
    const pageLimit = 200;
    const first = await fetchPropertiesServer(
        {
            category: 'rent',
            city,
            is_available: true,
            limit: pageLimit,
            skip: 0,
            sort_by: 'newest',
        },
        timeoutMs,
    );

    const allItems: Property[] = [...first.items];
    let skip = first.items.length;
    while (first.total > allItems.length && skip < first.total && skip < 2000) {
        const nextBatch = await fetchPropertiesServer(
            {
                category: 'rent',
                city,
                is_available: true,
                limit: pageLimit,
                skip,
                sort_by: 'newest',
            },
            timeoutMs,
        );
        if (nextBatch.items.length === 0) break;
        allItems.push(...nextBatch.items);
        skip += nextBatch.items.length;
    }

    const target = propertyType.toUpperCase().trim();
    const seenIds = new Set<string>();
    const items: Property[] = [];
    for (const p of allItems) {
        if (!p) continue;
        const idKey = String(p.id);
        if (seenIds.has(idKey)) continue;
        if ((p.type || '').toUpperCase().trim() === target) {
            seenIds.add(idKey);
            items.push(p);
        }
    }

    return {
        items,
        total: items.length,
        propertyCounts: first.propertyCounts,
    };
});

export async function fetchLocationAvailabilityServer(
    city = 'bangalore',
    timeoutMs = 8000,
    includeCategories = false,
): Promise<LocationAvailabilityItem[] | null> {
    try {
        const res = await api.get<LocationAvailabilityItem[]>(
            `${REALTY_PATH}/location-availability`,
            {
                params: {
                    city,
                    is_available: true,
                    ...(includeCategories ? { include_categories: true } : {}),
                },
                timeout: timeoutMs,
            },
        );
        return Array.isArray(res) ? adjustLocationAvailabilityForExcluded(res) : null;
    } catch {
        return null;
    }
}

