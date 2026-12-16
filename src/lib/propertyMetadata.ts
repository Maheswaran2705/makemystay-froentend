import type { Metadata } from 'next';
import { getPropertyDetailPath } from '@/lib/propertyRouting';
import {
    propertyDetailPageSeo,
    propertyErrorSeo,
    propertyUnavailableSeo,
} from '@/lib/seo';
import { pageSeoToMetadata } from '@/lib/nextMetadata';

export async function resolvePropertyPageMetadata(slug: string): Promise<Metadata> {
    const param = (slug || '').toLowerCase();

    const { fetchPropertyAnySlugServer } = await import('@/lib/server/fetchPropertyById');
    let property = null;
    try {
        property = await fetchPropertyAnySlugServer(param);
    } catch {
        // Backend temporarily unreachable: never throw in generateMetadata and never noindex a good listing.
        return {
            title: 'Verified PG & Rental Properties in Bangalore | MakeMyStay',
            description: 'Explore verified PGs, coliving spaces, and flats for rent in Bangalore with zero brokerage on MakeMyStay.',
            alternates: { canonical: `https://makemystay.ai/property/${param}` },
        };
    }

    if (!property) {
        return pageSeoToMetadata(propertyErrorSeo(`/property/${param}`));
    }

    const detailPath = getPropertyDetailPath(property);
    if (property.is_available === false) {
        return pageSeoToMetadata(propertyUnavailableSeo(detailPath, property.location));
    }

    return pageSeoToMetadata(propertyDetailPageSeo(property, detailPath));
}

export function isPropertySlugParam(slug: string): boolean {
    // Previously required a numeric prefix, which caused valid property slugs without IDs to be treated as non‑properties.
    // Treat any non‑empty slug as a potential property slug. The server‑side resolver will perform the actual existence check.
    return !!(slug && slug.trim().length > 0);
}
