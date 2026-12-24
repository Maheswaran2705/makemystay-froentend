import type { Metadata } from 'next';
import { applyQueryNoindex, pageSeoToMetadata } from '@/lib/nextMetadata';
import { apiAreaName } from '@/lib/locationAliases';
import { normalizeCitySlug } from '@/lib/listingsCategoryHubs';
import { normalizePgGenderParam } from '@/lib/propertySeoUtils';
import { listingsPageSeo } from '@/lib/seo';
import { FEATURED_LISTINGS_BANNER } from '@/data/featuredLaunch';
import {
    fetchLocationAvailabilityServer,
    fetchPropertiesServer,
    fetchPropertyByIdServer,
} from '@/lib/server/fetchPropertiesServer';
import Properties from '@/views/Properties';

type SearchParamsRecord = Record<string, string | string[] | undefined>;

type PageProps = {
    searchParams?: Promise<SearchParamsRecord>;
};

function firstParam(sp: SearchParamsRecord | undefined, key: string): string | undefined {
    const raw = sp?.[key];
    if (Array.isArray(raw)) return raw[0];
    return typeof raw === 'string' ? raw : undefined;
}

function buildInitialQueryString(sp: SearchParamsRecord | undefined): string {
    const params = new URLSearchParams();
    if (!sp) return '';
    for (const [k, v] of Object.entries(sp)) {
        const val = Array.isArray(v) ? v[0] : v;
        if (typeof val === 'string' && val !== '') {
            params.set(k, val);
        }
    }
    return params.toString();
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
    const sp = searchParams ? await searchParams : undefined;
    const base = pageSeoToMetadata(listingsPageSeo({
        pathname: '/properties',
        pageTitle: 'Properties in Bangalore',
        pageSubtitle: 'PGs, flats for rent, homes to buy, and plots across Bangalore',
        category: 'all',
        cityLabel: 'Bangalore',
    }));
    return applyQueryNoindex(base, sp, '/properties');
}

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: PageProps) {
    const sp = searchParams ? await searchParams : undefined;
    const initialQueryString = buildInitialQueryString(sp);

    const rawCat = firstParam(sp, 'cat')?.toLowerCase();
    const category =
        rawCat === 'pg' || rawCat === 'rent' || rawCat === 'buy' || rawCat === 'plot'
            ? rawCat
            : undefined;

    const rawCity = firstParam(sp, 'city');
    const areaForApi = rawCity && rawCity.toLowerCase() !== 'all' ? apiAreaName(rawCity) : 'bangalore';
    const citySlug =
        normalizeCitySlug(areaForApi) ??
        (areaForApi.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bangalore');

    const rawType = firstParam(sp, 'type');
    const property_type = rawType && rawType !== 'all' ? rawType : undefined;

    const rawMin = firstParam(sp, 'min');
    const rawMax = firstParam(sp, 'max');
    const priceTier = firstParam(sp, 'price');
    let min_price = rawMin ? parseFloat(rawMin) : undefined;
    let max_price = rawMax ? parseFloat(rawMax) : undefined;
    if (!Number.isFinite(min_price)) min_price = undefined;
    if (!Number.isFinite(max_price)) max_price = undefined;
    if (min_price === undefined && max_price === undefined && priceTier === 'low') max_price = 12000;
    if (min_price === undefined && max_price === undefined && priceTier === 'mid') {
        min_price = 8000;
        max_price = 16000;
    }
    if (min_price === undefined && max_price === undefined && priceTier === 'high') min_price = 14000;

    const rawSort = firstParam(sp, 'sort');
    const sort_by = rawSort === 'price_asc' || rawSort === 'price_desc' ? rawSort : 'newest';

    const search = firstParam(sp, 'q')?.trim() || undefined;
    const gender = category === 'pg' ? normalizePgGenderParam(firstParam(sp, 'gender')) : undefined;
    const sharing = category === 'pg' ? firstParam(sp, 'sharing')?.trim() || undefined : undefined;
    const furnishing = firstParam(sp, 'furnishing')?.trim() || undefined;
    const wifi = firstParam(sp, 'wifi') === 'true' ? true : undefined;
    const food = firstParam(sp, 'food') === 'true' ? true : undefined;
    const ac = firstParam(sp, 'ac') === 'true' ? true : undefined;

    const rawPage = firstParam(sp, 'page');
    const parsedPage = rawPage ? parseInt(rawPage, 10) : 1;
    const pageNum = Number.isFinite(parsedPage) && parsedPage >= 1 && parsedPage <= 100 ? parsedPage : 1;

    const shouldFetchFeatured =
        citySlug === 'bangalore' &&
        (!category || category === 'pg') &&
        !property_type &&
        min_price === undefined &&
        max_price === undefined &&
        !search &&
        !gender &&
        !sharing &&
        !furnishing &&
        !wifi &&
        !food &&
        !ac;

    const [
        { items: initialProperties, total, propertyCounts },
        initialFeaturedProperty,
        initialLocationAvailability,
    ] = await Promise.all([
        fetchPropertiesServer({
            category,
            city: citySlug,
            property_type,
            min_price,
            max_price,
            search,
            sort_by,
            gender,
            sharing,
            furnishing,
            wifi,
            food,
            ac,
            is_available: true,
            skip: (pageNum - 1) * 24,
            limit: 24,
        }),
        shouldFetchFeatured
            ? fetchPropertyByIdServer(FEATURED_LISTINGS_BANNER.propertyId)
            : Promise.resolve(null),
        fetchLocationAvailabilityServer(citySlug, 8000, true),
    ]);

    return (
        <Properties
            key="all"
            initialCity="Bangalore"
            initialQueryString={initialQueryString}
            pageTitle="Properties in Bangalore"
            pageSubtitle="PGs, flats for rent, homes to buy, and plots across Bangalore."
            initialProperties={initialProperties}
            initialTotalCount={total}
            initialPropertyCounts={propertyCounts}
            initialFeaturedProperty={initialFeaturedProperty}
            initialLocationAvailability={initialLocationAvailability}
        />
    );
}
