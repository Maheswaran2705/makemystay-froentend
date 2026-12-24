'use client';

import { useState, useMemo, useEffect, useCallback, useRef, Suspense, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { Link, useLocation, useSearchParams } from '@/lib/navigation';
import { SEOHead } from '@/components/seo/SEOHead';
import { JsonLd } from '@/components/seo/JsonLd';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { useProperties, useProperty, useCuratedPgProperties, useListingLocalityOptions, useScrollMemory } from '@/hooks';
import { FEATURED_LISTINGS_BANNER } from '@/data/featuredLaunch';
import {
    deriveCuratedPgAreas,
    filterCuratedPgProperties,
    sortCuratedPgProperties,
} from '@/lib/curatedPgListings';
import { ArrowRight, ChevronDown, Heart, MessageCircle, RefreshCw, Search } from 'lucide-react';
import { PropertyCard } from '@/components/modules/listings/PropertyCard';
import { FeaturedPromoBanner } from '@/components/modules/listings/FeaturedPromoBanner';
import { ListingFilterSidebar } from '@/components/modules/listings/ListingFilterSidebar';
import { ListingFilterBar, type ActiveFilterPill } from '@/components/modules/listings/ListingFilterBar';
import { ListingHero, type HeroClaimKey, type HeroBreadcrumb } from '@/components/modules/listings/ListingHero';
import { useWishlist } from '@/context/WishlistContext';
import { findPgLocationForArea } from '@/data/pgLocations';
import { apiAreaName } from '@/lib/locationAliases';
import { normalizePgGenderParam } from '@/lib/propertySeoUtils';
import { buildPageSEO, isValidListingPageParam, listingsPageSeo } from '@/lib/seo';
import {
    normalizeCitySlug,
    pathnameToActiveListingsTab,
    listingsHubTabNavigateUrl,
} from '@/lib/listingsCategoryHubs';
import { computeRentPlotStatsFromListings, plotSqftFromProperty } from '@/lib/listingInventoryStats';
import {
    LISTING_TAB_LABEL,
    buildEmptyFilterWhatsappMessage,
    deriveAvailableFilterOptions,
    formatFurnishingLabel,
    formatResultHeading,
    getBudgetPresetsForCategory,
    getListingHeaderCopy,
    parsePropertyPriceInr,
    type ListingCategoryKey,
} from '@/lib/listingPageUtils';
import { getWhatsappDigits } from '@/lib/whatsapp';
import type { LocationAvailabilityItem } from '@/lib/api/properties';
import type { Property } from '@/types/api';
import { SITE_NAME, SITE_URL } from '@/lib/siteConfig';

interface PropertiesProps {
    initialCategory?: 'all' | 'pg' | 'rent' | 'buy' | 'plot';
    initialTypeFilter?: string;
    initialCity?: string;
    pageTitle?: string;
    pageSubtitle?: string;
    initialMinPrice?: string;
    initialMaxPrice?: string;
    /** Embed listing UI inside another page (no Helmet, Navbar, Footer). */
    hideChrome?: boolean;
    /** Preserved for caller compatibility with rent hub embeds. */
    embedRentHubUi?: boolean;
    /** Preserved for caller compatibility with plot hub embeds. */
    embedPlotHubUi?: boolean;
    /** Live min/max rent (INR) for embedded rent hub hero — updated from loaded listings. */
    onRentHubInventoryRange?: (min: number | null, max: number | null) => void;
    /** Live min/max plot sqft for embedded plot hub hero. */
    onPlotHubInventoryRange?: (min: number | null, max: number | null) => void;
    onEmptyResultsChange?: (isEmpty: boolean) => void;
    /** Hub shells can mirror visible inventory into ItemList JSON-LD — max 100 items. */
    onDisplayedListingsForSeo?: (list: Property[]) => void;
    /** When set (e.g. `/pg-for-boys-in-*` hubs), filter PG listings without relying on `?gender=`. */
    forcedGenderFilter?: 'male' | 'female';
    /** Preserved for caller compatibility; map only displays when coordinates exist in API data. */
    showMapPanel?: boolean;
    /** SSR-seeded properties to render listing cards in initial HTML. */
    initialProperties?: Property[];
    /** Total live matching count from SSR payload. */
    initialTotalCount?: number;
    /** Hero overrides (area hubs): breadcrumbs, title, subtitle and an extra block under the claims. */
    hero?: {
        breadcrumbs?: HeroBreadcrumb[];
        title?: string;
        subtitle?: string;
        extra?: React.ReactNode;
    };
    /** Rendered directly under the filter card, above the listings (e.g. the AEO quick answer). */
    intro?: React.ReactNode;
    /** Live category counts from SSR payload. */
    initialPropertyCounts?: Record<string, number>;
    /** Restrict to the curated 16 PG properties in exact required order. */
    curatedPgOnly?: boolean;
    /** Raw query string from SSR so initial hydration matches URL params without flash. */
    initialQueryString?: string;
    /** SSR-seeded featured banner property so the highlight card renders without flash. */
    initialFeaturedProperty?: Property | null;
    /** SSR-seeded locality availability counts so popular area chips render immediately. */
    initialLocationAvailability?: LocationAvailabilityItem[] | null;
}

const KNOWN_METRO_SLUGS = ['bangalore', 'hyderabad', 'pune'];

function PropertiesUrlSync({ onSync }: { onSync: (qs: string) => void }) {
    const [searchParams] = useSearchParams();
    const qs = searchParams.toString();
    useEffect(() => {
        onSync(qs);
    }, [qs, onSync]);
    return null;
}

function normalizeSortParam(raw: string | null): 'newest' | 'price_asc' | 'price_desc' {
    if (raw === 'price_asc' || raw === 'price_desc' || raw === 'newest') return raw;
    return 'newest';
}

function PropertiesInner({
    initialCategory = 'all',
    initialTypeFilter = 'all',
    initialCity = 'all',
    pageTitle,
    pageSubtitle,
    hideChrome = false,
    embedRentHubUi = false,
    embedPlotHubUi = false,
    initialMinPrice = '',
    initialMaxPrice = '',
    onRentHubInventoryRange,
    onPlotHubInventoryRange,
    onEmptyResultsChange,
    onDisplayedListingsForSeo,
    forcedGenderFilter,
    showMapPanel: initialMapProp = false,
    initialProperties,
    initialTotalCount,
    initialPropertyCounts,
    curatedPgOnly = false,
    initialQueryString,
    initialFeaturedProperty,
    initialLocationAvailability,
    hero,
    intro,
}: PropertiesProps) {
    const router = useRouter();
    const location = useLocation();
    const initialSp = useMemo(() => new URLSearchParams(initialQueryString ?? ''), [initialQueryString]);
    const [urlQueryString, setUrlQueryString] = useState(initialQueryString ?? '');
    const [hasUrlSynced, setHasUrlSynced] = useState(initialQueryString !== undefined);
    const searchParams = useMemo(() => new URLSearchParams(urlQueryString), [urlQueryString]);
    const { wishlist } = useWishlist();

    const [category, setCategory] = useState<ListingCategoryKey>(
        () => (initialSp.get('cat') as ListingCategoryKey | null) ?? initialCategory,
    );
    const [locationFilter, setLocationFilter] = useState(() => initialSp.get('city') ?? initialCity);
    const [typeFilter, setTypeFilter] = useState(() => initialSp.get('type') ?? initialTypeFilter);
    const [minPrice, setMinPrice] = useState(() => initialSp.get('min') ?? initialMinPrice);
    const [maxPrice, setMaxPrice] = useState(() => initialSp.get('max') ?? initialMaxPrice);
    const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>(() =>
        normalizeSortParam(initialSp.get('sort')),
    );
    const [searchQuery, setSearchQuery] = useState(() => initialSp.get('q') ?? '');
    const [sharingFilter, setSharingFilter] = useState(() => initialSp.get('sharing') ?? '');
    const [furnishingFilter, setFurnishingFilter] = useState(() => initialSp.get('furnishing') ?? '');
    const [plotSizeFilter, setPlotSizeFilter] = useState(() => initialSp.get('plot_size') ?? '');
    const [mapOpen, setMapOpen] = useState(() =>
        initialSp.has('map') ? initialSp.get('map') === '1' : initialMapProp,
    );

    const handleUrlSync = useCallback(
        (qs: string) => {
            setUrlQueryString(qs);
            const sp = new URLSearchParams(qs);
            const cat = sp.get('cat') as ListingCategoryKey | null;
            setCategory(cat ?? initialCategory);
            setLocationFilter(sp.get('city') ?? initialCity);
            setTypeFilter(sp.get('type') ?? initialTypeFilter);
            setMinPrice(sp.get('min') ?? initialMinPrice);
            setMaxPrice(sp.get('max') ?? initialMaxPrice);
            setSortBy(normalizeSortParam(sp.get('sort')));
            setSearchQuery(sp.get('q') ?? '');
            setSharingFilter(sp.get('sharing') ?? '');
            setFurnishingFilter(sp.get('furnishing') ?? '');
            setPlotSizeFilter(sp.get('plot_size') ?? '');
            if (sp.has('map')) setMapOpen(sp.get('map') === '1');
            setHasUrlSynced(true);
        },
        [initialCategory, initialCity, initialTypeFilter, initialMinPrice, initialMaxPrice],
    );

    const setSearchParams = useCallback(
        (
            next: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams),
            options?: { replace?: boolean },
        ) => {
            const currentQs =
                typeof window !== 'undefined' ? window.location.search.replace(/^\?/, '') : urlQueryString;
            let params: URLSearchParams;
            if (typeof next === 'function') {
                params = next(new URLSearchParams(currentQs));
            } else if (next instanceof URLSearchParams) {
                params = next;
            } else {
                params = new URLSearchParams();
                for (const [k, v] of Object.entries(next)) {
                    if (v !== undefined && v !== '') params.set(k, v);
                }
            }
            const qs = params.toString();
            setUrlQueryString(qs);
            const pathname = location.pathname || '/properties';
            const href = qs ? `${pathname}?${qs}` : pathname;
            if (options?.replace) router.replace(href, { scroll: false });
            else router.push(href, { scroll: false });
        },
        [router, location.pathname, urlQueryString],
    );

    const pageQueryParam = searchParams.get('page');
    const listingPageNum = useMemo(() => {
        if (!pageQueryParam || !isValidListingPageParam(pageQueryParam)) return 1;
        const n = parseInt(pageQueryParam, 10);
        if (!Number.isFinite(n)) return 1;
        return Math.max(1, Math.min(100, n));
    }, [pageQueryParam]);

    // Sync state changes to URL (debounced) without forcing default `?city=Bangalore`
    useEffect(() => {
        if (!hasUrlSynced) return;
        const timer = setTimeout(() => {
            const params: Record<string, string> = {};
            const onPropertiesIndex = location.pathname === '/properties';
            if (onPropertiesIndex && category !== 'all') {
                params.cat = category;
            }
            const isDefaultCity =
                initialCity !== 'all' &&
                locationFilter.trim().toLowerCase() === String(initialCity).trim().toLowerCase();
            if (locationFilter !== 'all' && !isDefaultCity) params.city = locationFilter;
            const isDefaultType =
                initialTypeFilter !== 'all' &&
                typeFilter.trim().toLowerCase() === String(initialTypeFilter).trim().toLowerCase();
            if (typeFilter !== 'all' && !isDefaultType) params.type = typeFilter;
            if (minPrice) params.min = minPrice;
            if (maxPrice) params.max = maxPrice;
            if (sortBy !== 'newest') params.sort = sortBy;
            if (searchQuery) params.q = searchQuery;
            if (sharingFilter) params.sharing = sharingFilter;
            if (furnishingFilter) params.furnishing = furnishingFilter;
            if (plotSizeFilter) params.plot_size = plotSizeFilter;

            const pageRaw = searchParams.get('page');
            if (isValidListingPageParam(pageRaw) && pageRaw && parseInt(pageRaw, 10) > 1) {
                params.page = pageRaw.trim();
            }

            for (const key of ['wifi', 'food', 'ac', 'price', 'gender', 'map'] as const) {
                const v = searchParams.get(key);
                if (v) params[key] = v;
            }

            const currentParams = Object.fromEntries(searchParams.entries());
            if (JSON.stringify(params) !== JSON.stringify(currentParams)) {
                setSearchParams(params, { replace: true });
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [
        category,
        location.pathname,
        locationFilter,
        typeFilter,
        minPrice,
        maxPrice,
        sortBy,
        searchQuery,
        sharingFilter,
        furnishingFilter,
        plotSizeFilter,
        initialCity,
        initialTypeFilter,
        hasUrlSynced,
        setSearchParams,
        searchParams,
        pageQueryParam,
    ]);

    useEffect(() => {
        if (initialCategory !== category && !searchParams.get('cat')) {
            setCategory(initialCategory);
        }
    }, [initialCategory]);

    const defaultMetroSlug = useMemo(() => {
        return normalizeCitySlug(initialCity !== 'all' ? initialCity : undefined) ?? 'bangalore';
    }, [initialCity]);

    /** City-level scope for the areas row: area hubs (e.g. /pg/marathahalli) still list the whole metro. */
    const metroSlug = useMemo(
        () => (KNOWN_METRO_SLUGS.includes(defaultMetroSlug) ? defaultMetroSlug : 'bangalore'),
        [defaultMetroSlug],
    );

    const activeTabKey = useMemo((): ListingCategoryKey => {
        if (location.pathname === '/properties') return category;
        const implied = pathnameToActiveListingsTab(location.pathname);
        if (implied !== null) return implied;
        return category;
    }, [location.pathname, category]);

    useEffect(() => {
        if (location.pathname === '/properties') return;
        const implied = pathnameToActiveListingsTab(location.pathname);
        if (implied !== null && implied !== category) {
            setCategory(implied);
        }
    }, [location.pathname, category]);

    const wifiOn = searchParams.get('wifi') === 'true';
    const foodOn = searchParams.get('food') === 'true';
    const acOn = searchParams.get('ac') === 'true';
    const priceTier = searchParams.get('price');

    const genderFilter = useMemo(() => {
        if (forcedGenderFilter) return forcedGenderFilter;
        if (category !== 'pg') return undefined;
        return normalizePgGenderParam(searchParams.get('gender'));
    }, [forcedGenderFilter, category, searchParams]);

    const apiCity = useMemo(() => {
        if (locationFilter === 'all') return defaultMetroSlug;
        // Area pages can be named after a road ("Sarjapur Road") while listings use the short name ("Sarjapur").
        const areaForApi = apiAreaName(locationFilter);
        return (
            normalizeCitySlug(areaForApi) ??
            String(areaForApi).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        );
    }, [locationFilter, defaultMetroSlug]);

    const apiParams = useMemo(() => {
        const q = searchQuery.trim() || undefined;
        let min_price = minPrice ? parseFloat(minPrice) : undefined;
        let max_price = maxPrice ? parseFloat(maxPrice) : undefined;
        if (!min_price && !max_price && priceTier === 'low') max_price = 12000;
        if (!min_price && !max_price && priceTier === 'mid') {
            min_price = 8000;
            max_price = 16000;
        }
        if (!min_price && !max_price && priceTier === 'high') min_price = 14000;

        const base = {
            search: q,
            min_price,
            max_price,
            city: apiCity,
            sort_by: sortBy,
            is_available: true,
            gender: category === 'pg' ? genderFilter : undefined,
            sharing: category === 'pg' && sharingFilter ? sharingFilter : undefined,
            furnishing: furnishingFilter || undefined,
            wifi: wifiOn || undefined,
            food: foodOn || undefined,
            ac: acOn || undefined,
        };
        if (category === 'all') {
            return { ...base, property_type: typeFilter === 'all' ? undefined : typeFilter };
        }
        return { ...base, category, property_type: typeFilter === 'all' ? undefined : typeFilter };
    }, [
        category,
        searchQuery,
        typeFilter,
        minPrice,
        maxPrice,
        apiCity,
        sortBy,
        priceTier,
        genderFilter,
        sharingFilter,
        furnishingFilter,
        wifiOn,
        foodOn,
        acOn,
    ]);

    const hasUserFiltersOrSearch = Boolean(
        searchQuery.trim() ||
            locationFilter.trim().toLowerCase() !== String(initialCity).trim().toLowerCase() ||
            typeFilter.trim().toLowerCase() !== String(initialTypeFilter).trim().toLowerCase() ||
            minPrice !== initialMinPrice ||
            maxPrice !== initialMaxPrice ||
            sortBy !== 'newest' ||
            sharingFilter ||
            furnishingFilter ||
            plotSizeFilter ||
            priceTier ||
            wifiOn ||
            foodOn ||
            acOn ||
            Boolean(genderFilter && !forcedGenderFilter),
    );

    const matchesSsrSeed =
        initialQueryString !== undefined
            ? urlQueryString === initialQueryString &&
              category === ((initialSp.get('cat') as ListingCategoryKey | null) ?? initialCategory) &&
              locationFilter === (initialSp.get('city') ?? initialCity) &&
              typeFilter === (initialSp.get('type') ?? initialTypeFilter) &&
              minPrice === (initialSp.get('min') ?? initialMinPrice) &&
              maxPrice === (initialSp.get('max') ?? initialMaxPrice) &&
              sortBy === normalizeSortParam(initialSp.get('sort')) &&
              searchQuery === (initialSp.get('q') ?? '') &&
              sharingFilter === (initialSp.get('sharing') ?? '') &&
              furnishingFilter === (initialSp.get('furnishing') ?? '') &&
              plotSizeFilter === (initialSp.get('plot_size') ?? '')
            : category === initialCategory && !hasUserFiltersOrSearch && listingPageNum === 1;

    // Never run frontend search/filtering: curated mode only runs on the unfiltered initial PG landing view.
    const isCuratedPgMode = Boolean(
        !hasUserFiltersOrSearch &&
            (curatedPgOnly ||
                (category === 'pg' &&
                    !forcedGenderFilter &&
                    (location.pathname === '/pg' ||
                        location.pathname === '/pg/bangalore' ||
                        location.pathname === '/properties'))),
    );

    const PAGE_SIZE = 24;
    const [curatedVisibleCount, setCuratedVisibleCount] = useState(
        () => Math.max(1, listingPageNum) * PAGE_SIZE,
    );

    const {
        properties: genericProperties,
        totalCount: genericTotalCount,
        propertyCounts: genericPropertyCounts,
        loading: genericLoading,
        error: genericError,
        refetch: genericRefetch,
        loadMore: genericLoadMore,
        hasMore: genericHasMore,
        loadingMore: genericLoadingMore,
    } = useProperties(apiParams, {
        infiniteScroll: true,
        pageSize: PAGE_SIZE,
        initialListingPage: listingPageNum,
        initialProperties: !isCuratedPgMode && matchesSsrSeed ? initialProperties : undefined,
        initialTotalCount: !isCuratedPgMode && matchesSsrSeed ? initialTotalCount : undefined,
        initialPropertyCounts: !isCuratedPgMode && matchesSsrSeed ? initialPropertyCounts : undefined,
        enabled: !isCuratedPgMode,
    });

    const curatedQuery = useCuratedPgProperties({
        enabled: isCuratedPgMode,
        initialProperties: isCuratedPgMode ? initialProperties : undefined,
        initialPropertyCounts: isCuratedPgMode ? initialPropertyCounts : undefined,
    });

    const properties = isCuratedPgMode ? curatedQuery.properties : genericProperties;
    const totalCount = isCuratedPgMode ? curatedQuery.properties.length : genericTotalCount;
    const propertyCounts = useMemo(() => {
        if (!isCuratedPgMode) return genericPropertyCounts;
        const base = curatedQuery.propertyCounts ?? initialPropertyCounts;
        if (!base) return { pg: curatedQuery.properties.length };
        return { ...base, pg: curatedQuery.properties.length };
    }, [isCuratedPgMode, genericPropertyCounts, curatedQuery.propertyCounts, initialPropertyCounts, curatedQuery.properties.length]);
    const loading = isCuratedPgMode ? curatedQuery.loading : genericLoading;
    const error = isCuratedPgMode ? curatedQuery.error : genericError;
    const refetch = isCuratedPgMode ? curatedQuery.refetch : genericRefetch;
    const loadingMore = isCuratedPgMode ? false : genericLoadingMore;

    const syncedFullUrl = urlQueryString ? `${location.pathname}?${urlQueryString}` : location.pathname;
    useScrollMemory(hasUrlSynced && !loading, { urlKey: syncedFullUrl });

    const listingFilterKey = useMemo(
        () =>
            JSON.stringify({
                category,
                searchQuery,
                typeFilter,
                minPrice,
                maxPrice,
                apiCity,
                sortBy,
                priceTier,
                wifiOn,
                foodOn,
                acOn,
                sharingFilter,
                furnishingFilter,
                plotSizeFilter,
                genderKey: genderFilter ?? '',
            }),
        [
            category,
            searchQuery,
            typeFilter,
            minPrice,
            maxPrice,
            apiCity,
            sortBy,
            priceTier,
            wifiOn,
            foodOn,
            acOn,
            sharingFilter,
            furnishingFilter,
            plotSizeFilter,
            genderFilter,
        ],
    );

    const listingFilterKeyPrev = useRef<string | null>(null);
    useEffect(() => {
        if (listingFilterKeyPrev.current === null) {
            listingFilterKeyPrev.current = listingFilterKey;
            return;
        }
        if (listingFilterKeyPrev.current === listingFilterKey) return;
        listingFilterKeyPrev.current = listingFilterKey;
        setCuratedVisibleCount(PAGE_SIZE);
        if (!searchParams.get('page')) return;
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('page');
                return next;
            },
            { replace: true },
        );
    }, [listingFilterKey, searchParams, setSearchParams]);

    const availableFilterOptions = useMemo(
        () =>
            deriveAvailableFilterOptions(Array.isArray(properties) ? properties : [], {
                gender: genderFilter,
                sharing: sharingFilter,
                food: foodOn,
                typeFilter,
                furnishing: furnishingFilter,
                plotSize: plotSizeFilter,
            }),
        [properties, genderFilter, sharingFilter, foodOn, typeFilter, furnishingFilter, plotSizeFilter],
    );

    const propertyListFiltered = useMemo(() => {
        try {
            const rawList = Array.isArray(properties) ? properties : [];
            if (isCuratedPgMode) {
                return filterCuratedPgProperties(rawList, {
                    searchQuery,
                    area: apiAreaName(locationFilter),
                    minPrice,
                    maxPrice,
                    priceTier,
                    genderFilter,
                    sharingFilter,
                    furnishingFilter,
                    typeFilter,
                    wifiOn,
                    foodOn,
                    acOn,
                });
            }

            let list = rawList.filter((p) => !!p);

            if (plotSizeFilter) {
                list = list.filter((p) => {
                    const sq = plotSqftFromProperty(p);
                    if (sq == null) return false;
                    if (plotSizeFilter === 'under-1200') return sq < 1200;
                    if (plotSizeFilter === '1200-2400') return sq >= 1200 && sq <= 2400;
                    if (plotSizeFilter === '2400-plus') return sq > 2400;
                    return true;
                });
            }

            if (category !== 'all') {
                const byCategory = list.filter((p) => p.category === category);
                if (byCategory.length > 0 || category !== 'rent') {
                    list = byCategory;
                }
            }

            if (typeFilter && typeFilter !== 'all') {
                list = list.filter((p) => {
                    const pt = (p.type || '').toUpperCase().trim();
                    const ptCompact = pt.replace(/\s+/g, '');
                    const target = typeFilter.toUpperCase().trim();
                    const targetCompact = target.replace(/\s+/g, '');
                    if (targetCompact === 'BHK') {
                        return ptCompact.includes('BHK');
                    }
                    if (targetCompact === 'RK' || targetCompact === '1RK') {
                        return ptCompact.includes('1RK');
                    }
                    if (target === '1 & 2 BHK') {
                        return pt === '1BHK' || pt === '2BHK' || pt === '1 & 2 BHK' || pt === '1_2_BHK';
                    }
                    if (target === '1BHK') {
                        return pt === '1BHK';
                    }
                    if (target === '2BHK') {
                        return pt === '2BHK';
                    }
                    return pt === target;
                });
            }

            return list;
        } catch (e) {
            console.error('[Properties] Filtering error:', e);
            return [];
        }
    }, [
        isCuratedPgMode,
        properties,
        searchQuery,
        locationFilter,
        minPrice,
        maxPrice,
        priceTier,
        wifiOn,
        foodOn,
        acOn,
        category,
        genderFilter,
        sharingFilter,
        furnishingFilter,
        plotSizeFilter,
        typeFilter,
    ]);

    const propertyListSortedAll = useMemo(() => {
        if (isCuratedPgMode) {
            return sortCuratedPgProperties(propertyListFiltered, sortBy);
        }
        const list = [...propertyListFiltered];
        if (sortBy === 'price_asc') {
            return list.sort((a, b) => {
                const pa = parsePropertyPriceInr(a.price);
                const pb = parsePropertyPriceInr(b.price);
                if (pa == null && pb == null) return 0;
                if (pa == null) return 1;
                if (pb == null) return -1;
                return pa - pb;
            });
        }
        if (sortBy === 'price_desc') {
            return list.sort((a, b) => {
                const pa = parsePropertyPriceInr(a.price);
                const pb = parsePropertyPriceInr(b.price);
                if (pa == null && pb == null) return 0;
                if (pa == null) return 1;
                if (pb == null) return -1;
                return pb - pa;
            });
        }
        return list;
    }, [isCuratedPgMode, propertyListFiltered, sortBy]);

    const propertyListOrdered = useMemo(() => {
        if (!isCuratedPgMode) return propertyListSortedAll;
        return propertyListSortedAll.slice(0, curatedVisibleCount);
    }, [isCuratedPgMode, propertyListSortedAll, curatedVisibleCount]);

    const shouldPinFeaturedBannerProperty =
        apiCity === 'bangalore' &&
        (category === 'all' || category === 'pg') &&
        typeFilter === 'all' &&
        !forcedGenderFilter &&
        !hasUserFiltersOrSearch;

    const featuredInList = useMemo(() => {
        if (!shouldPinFeaturedBannerProperty) return undefined;
        return propertyListSortedAll.find(
            (p) =>
                String(p.id) === String(FEATURED_LISTINGS_BANNER.propertyId) ||
                (p.title || '').toLowerCase().includes(FEATURED_LISTINGS_BANNER.titleIncludes),
        );
    }, [shouldPinFeaturedBannerProperty, propertyListSortedAll]);

    const { property: fetchedFeaturedBannerProperty } = useProperty(
        shouldPinFeaturedBannerProperty && !featuredInList
            ? FEATURED_LISTINGS_BANNER.propertyId
            : null,
        initialFeaturedProperty,
        { summary: true },
    );

    const featuredBannerProperty = useMemo(() => {
        if (!shouldPinFeaturedBannerProperty) return null;
        return featuredInList ?? fetchedFeaturedBannerProperty ?? initialFeaturedProperty ?? null;
    }, [
        shouldPinFeaturedBannerProperty,
        featuredInList,
        fetchedFeaturedBannerProperty,
        initialFeaturedProperty,
    ]);

    const hasMore = isCuratedPgMode
        ? curatedVisibleCount < propertyListSortedAll.length
        : genericHasMore;

    const loadMore = useCallback(async () => {
        if (isCuratedPgMode) {
            setCuratedVisibleCount((c) => c + PAGE_SIZE);
            return;
        }
        await genericLoadMore();
    }, [isCuratedPgMode, genericLoadMore, PAGE_SIZE]);

    const hasGeoCoordinates = useMemo(
        () =>
            propertyListFiltered.some(
                (p) =>
                    typeof p.latitude === 'number' &&
                    Number.isFinite(p.latitude) &&
                    typeof p.longitude === 'number' &&
                    Number.isFinite(p.longitude),
            ),
        [propertyListFiltered],
    );

    const showMap = hasGeoCoordinates && mapOpen;
    // Left filter sidebar on desktop; hidden while the map panel takes the right column.
    const showSidebar = !showMap;
    const [filterBarStickyBottom, setFilterBarStickyBottom] = useState(220);
    const stickyAsideStyle = {
        '--listing-sticky-top': `${filterBarStickyBottom + 16}px`,
    } as CSSProperties;

    const inventoryStats = useMemo(
        () => computeRentPlotStatsFromListings(propertyListFiltered),
        [propertyListFiltered],
    );

    useEffect(() => {
        if (!embedRentHubUi || !onRentHubInventoryRange) return;
        onRentHubInventoryRange(inventoryStats.rentMinInr, inventoryStats.rentMaxInr);
    }, [embedRentHubUi, onRentHubInventoryRange, inventoryStats.rentMinInr, inventoryStats.rentMaxInr]);

    useEffect(() => {
        if (!embedPlotHubUi || !onPlotHubInventoryRange) return;
        onPlotHubInventoryRange(inventoryStats.plotSqftMin, inventoryStats.plotSqftMax);
    }, [embedPlotHubUi, onPlotHubInventoryRange, inventoryStats.plotSqftMin, inventoryStats.plotSqftMax]);

    const cityLabelDisplay = useMemo(() => {
        if (locationFilter === 'all') {
            if (initialCity && initialCity !== 'all') {
                return initialCity.charAt(0).toUpperCase() + initialCity.slice(1);
            }
            return 'Bangalore';
        }
        const s = String(locationFilter).trim();
        if (!s) return 'Bangalore';
        return s.charAt(0).toUpperCase() + s.slice(1);
    }, [locationFilter, initialCity]);

    const headerCopy = useMemo(
        () => getListingHeaderCopy(activeTabKey, cityLabelDisplay),
        [activeTabKey, cityLabelDisplay],
    );
    const resolvedTitle = pageTitle || headerCopy.title;
    const resolvedSubtitle = pageSubtitle || headerCopy.subtitle;

    const listingsHelmet = useMemo(() => {
        if (hideChrome) return null;
        const page = listingsPageSeo({
            pathname: location.pathname,
            pageTitle: resolvedTitle,
            pageSubtitle: resolvedSubtitle,
            category,
            cityLabel: locationFilter === 'all' ? 'all' : locationFilter,
            totalCount: totalCount ?? undefined,
            listingPage: listingPageNum,
        });
        return buildPageSEO({
            ...page,
            noindex: Boolean(page.noindex),
        });
    }, [
        hideChrome,
        location.pathname,
        resolvedTitle,
        resolvedSubtitle,
        category,
        locationFilter,
        totalCount,
        listingPageNum,
    ]);

    useEffect(() => {
        if (error) return;
        const shouldNoindexEmptyResults = !loading && !error && propertyListOrdered.length === 0;
        onEmptyResultsChange?.(shouldNoindexEmptyResults);
    }, [onEmptyResultsChange, loading, propertyListOrdered.length, error]);

    useEffect(() => {
        if (!onDisplayedListingsForSeo) return;
        if (loading && propertyListOrdered.length === 0) return;
        onDisplayedListingsForSeo(propertyListOrdered.slice(0, 100));
    }, [onDisplayedListingsForSeo, loading, propertyListOrdered]);

    const [sentinelEl, setSentinelEl] = useState<HTMLDivElement | null>(null);
    useEffect(() => {
        if (!sentinelEl || !hasMore || loading || loadingMore) return;
        const obs = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    void loadMore();
                }
            },
            { root: null, rootMargin: '600px', threshold: 0 },
        );
        obs.observe(sentinelEl);
        return () => obs.disconnect();
    }, [sentinelEl, hasMore, loading, loadingMore, loadMore]);

    const { areas: localitiesFromApi, areaCounts: apiAreaCounts, stats: apiInventoryCoverage } = useListingLocalityOptions(
        undefined,
        activeTabKey,
        metroSlug,
        !isCuratedPgMode,
        initialLocationAvailability,
        defaultMetroSlug,
    );
    const curatedLocalityData = useMemo(
        () => (isCuratedPgMode ? deriveCuratedPgAreas(Array.isArray(properties) ? properties : []) : null),
        [isCuratedPgMode, properties],
    );
    const areaCounts = curatedLocalityData ? curatedLocalityData.areaCounts : apiAreaCounts;
    const inventoryCoverage = curatedLocalityData ? curatedLocalityData.stats : apiInventoryCoverage;
    const areaOptions = useMemo(() => {
        if (curatedLocalityData) return curatedLocalityData.areas;
        if (localitiesFromApi.length > 0) return localitiesFromApi;
        const set = new Set<string>();
        const rows = Array.isArray(properties) ? properties : [];
        for (const p of rows) {
            if (!p || p.is_available === false) continue;
            const loc = typeof p.location === 'string' ? p.location.trim() : '';
            if (!loc) continue;
            const head = loc.split(',')[0].trim();
            if (head.length <= 1 || head === 'Unknown Location') continue;
            set.add(findPgLocationForArea(head)?.name ?? head);
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b, 'en-IN'));
    }, [curatedLocalityData, localitiesFromApi, properties]);

    const updateParamKey = useCallback(
        (key: string, value: string | null) => {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                if (value) next.set(key, value);
                else next.delete(key);
                return next;
            }, { replace: true });
        },
        [setSearchParams],
    );

    const resetFilters = useCallback(() => {
        setMinPrice('');
        setMaxPrice('');
        setLocationFilter(initialCity);
        setSortBy('newest');
        setSearchQuery('');
        setTypeFilter('all');
        setSharingFilter('');
        setFurnishingFilter('');
        setPlotSizeFilter('');
        setSearchParams({}, { replace: true });
    }, [initialCity, setSearchParams]);

    const categoryHref = useCallback(
        (cat: ListingCategoryKey) => listingsHubTabNavigateUrl(cat, apiCity, searchQuery),
        [apiCity, searchQuery],
    );

    const metroLabel = useMemo(
        () => metroSlug.charAt(0).toUpperCase() + metroSlug.slice(1),
        [metroSlug],
    );

    const areaSelectValue = useMemo(() => {
        const cur = locationFilter.trim().toLowerCase();
        if (!cur || cur === 'all' || cur === metroSlug.toLowerCase()) return '';
        return locationFilter;
    }, [locationFilter, metroSlug]);

    const hasClientFilters = Boolean(plotSizeFilter);
    const displayResultCount = isCuratedPgMode
        ? propertyListFiltered.length
        : hasClientFilters
          ? propertyListOrdered.length
          : (totalCount ?? propertyListOrdered.length);

    const activeFilterPills = useMemo<ActiveFilterPill[]>(() => {
        const pills: ActiveFilterPill[] = [];
        if (searchQuery.trim()) {
            pills.push({
                key: 'q',
                label: `"${searchQuery.trim()}"`,
                onRemove: () => setSearchQuery(''),
            });
        }
        const isDefaultCity =
            locationFilter === 'all' ||
            (initialCity !== 'all' && locationFilter.toLowerCase() === initialCity.toLowerCase());
        if (!isDefaultCity) {
            pills.push({
                key: 'city',
                label: locationFilter,
                onRemove: () => setLocationFilter(initialCity),
            });
        }
        if (minPrice || maxPrice) {
            const label =
                minPrice && maxPrice
                    ? `₹${Number(minPrice).toLocaleString('en-IN')} – ₹${Number(maxPrice).toLocaleString('en-IN')}`
                    : minPrice
                      ? `₹${Number(minPrice).toLocaleString('en-IN')}+`
                      : `Up to ₹${Number(maxPrice).toLocaleString('en-IN')}`;
            pills.push({
                key: 'budget',
                label,
                onRemove: () => {
                    setMinPrice('');
                    setMaxPrice('');
                    updateParamKey('price', null);
                },
            });
        }
        if (typeFilter && typeFilter !== 'all') {
            pills.push({
                key: 'type',
                label: typeFilter,
                onRemove: () => setTypeFilter('all'),
            });
        }
        if (genderFilter && !forcedGenderFilter) {
            pills.push({
                key: 'gender',
                label: genderFilter === 'male' ? 'Boys' : 'Girls',
                onRemove: () => updateParamKey('gender', null),
            });
        }
        if (sharingFilter) {
            pills.push({
                key: 'sharing',
                label: `${sharingFilter} sharing`,
                onRemove: () => setSharingFilter(''),
            });
        }
        if (furnishingFilter) {
            pills.push({
                key: 'furnishing',
                label: formatFurnishingLabel(furnishingFilter),
                onRemove: () => setFurnishingFilter(''),
            });
        }
        if (foodOn) {
            pills.push({
                key: 'food',
                label: 'Meals included',
                onRemove: () => updateParamKey('food', null),
            });
        }
        if (wifiOn) {
            pills.push({
                key: 'wifi',
                label: 'WiFi',
                onRemove: () => updateParamKey('wifi', null),
            });
        }
        if (acOn) {
            pills.push({
                key: 'ac',
                label: 'AC',
                onRemove: () => updateParamKey('ac', null),
            });
        }
        if (plotSizeFilter) {
            const bucket = availableFilterOptions.plotSizeBuckets.find((b) => b.id === plotSizeFilter);
            pills.push({
                key: 'plot_size',
                label: bucket?.label || plotSizeFilter,
                onRemove: () => setPlotSizeFilter(''),
            });
        }
        return pills;
    }, [
        searchQuery,
        locationFilter,
        initialCity,
        minPrice,
        maxPrice,
        typeFilter,
        genderFilter,
        forcedGenderFilter,
        sharingFilter,
        furnishingFilter,
        foodOn,
        wifiOn,
        acOn,
        plotSizeFilter,
        availableFilterOptions.plotSizeBuckets,
        updateParamKey,
    ]);

    const emptyWhatsappHref = useMemo(() => {
        const msg = buildEmptyFilterWhatsappMessage({
            categoryLabel: LISTING_TAB_LABEL[activeTabKey].toLowerCase(),
            areaOrCity: cityLabelDisplay,
            searchQuery,
            minPrice,
            maxPrice,
            typeFilter,
            genderFilter,
            sharingFilter,
            furnishingFilter,
            foodOn,
            wifiOn,
        });
        return `https://wa.me/${getWhatsappDigits()}?text=${encodeURIComponent(msg)}`;
    }, [
        activeTabKey,
        cityLabelDisplay,
        searchQuery,
        minPrice,
        maxPrice,
        typeFilter,
        genderFilter,
        sharingFilter,
        furnishingFilter,
        foodOn,
        wifiOn,
    ]);

    const mapQuery = useMemo(() => {
        const categoryLabel = category === 'pg' ? 'PG' : 'property';
        return encodeURIComponent(`${categoryLabel} in ${cityLabelDisplay}`);
    }, [category, cityLabelDisplay]);

    const listingPageLd = useMemo(() => {
        const path = location.pathname || '/properties';
        const url = `${SITE_URL}${path}`;
        return {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'CollectionPage',
                    '@id': `${url}#collection`,
                    url,
                    name: resolvedTitle,
                    description: resolvedSubtitle,
                    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
                },
                // Embedded listings (hideChrome) sit inside pages that already emit their own
                // BreadcrumbList, so only emit one here for the standalone listing hubs.
                ...(hideChrome
                    ? []
                    : [
                          {
                              '@type': 'BreadcrumbList',
                              itemListElement: [
                                  { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
                                  { '@type': 'ListItem', position: 2, name: resolvedTitle, item: url },
                              ],
                          },
                      ]),
            ],
        };
    }, [location.pathname, resolvedTitle, resolvedSubtitle, hideChrome]);

    const areaChipsWithHref = useMemo(() => {
        return areaCounts.slice(0, 14).map((area) => {
            const loc = area.slug ? { slug: area.slug } : findPgLocationForArea(area.name);
            let href: string;
            if (activeTabKey === 'pg' && loc?.slug) {
                href = `/pg/${loc.slug}`;
            } else if (activeTabKey === 'rent' && loc?.slug) {
                href = `/rent/${loc.slug}`;
            } else if (location.pathname === '/properties' || location.pathname.startsWith('/properties/in/')) {
                const p = new URLSearchParams();
                if (activeTabKey !== 'all') p.set('cat', activeTabKey);
                p.set('city', area.name);
                href = `/properties?${p.toString()}`;
            } else {
                href = listingsHubTabNavigateUrl(activeTabKey, area.name, '');
            }
            return { ...area, href };
        });
    }, [areaCounts, activeTabKey, location.pathname]);

    const heroBreadcrumbs = useMemo<HeroBreadcrumb[]>(() => {
        if (hero?.breadcrumbs && hero.breadcrumbs.length > 0) return hero.breadcrumbs;
        return [{ name: 'Home', path: '/' }, { name: hero?.title ?? resolvedTitle }];
    }, [hero, resolvedTitle]);

    /**
     * Hero claims: only the three approved ones, each hidden when it does not apply.
     * - verified: only when every active listing in this category carries a real last_verified_at.
     * - brokerage: tenant-side claim, so PG / rent / all only.
     * - visit: applies to every category.
     */
    const heroClaims = useMemo<HeroClaimKey[]>(() => {
        const claims: HeroClaimKey[] = [];
        if (inventoryCoverage && inventoryCoverage.total > 0 && inventoryCoverage.withVerifiedDate === inventoryCoverage.total) {
            claims.push('verified');
        }
        if (activeTabKey === 'pg' || activeTabKey === 'rent' || activeTabKey === 'all') claims.push('brokerage');
        claims.push('visit');
        return claims;
    }, [inventoryCoverage, activeTabKey]);

    const budgetPresets = useMemo(() => getBudgetPresetsForCategory(activeTabKey), [activeTabKey]);
    const ContentWrapper = hideChrome ? 'div' : 'main';

    return (
        <div
            style={stickyAsideStyle}
            className="bg-page min-h-screen text-ink font-sans flex flex-col overflow-x-clip"
        >
            <Suspense fallback={null}>
                <PropertiesUrlSync onSync={handleUrlSync} />
            </Suspense>
            {listingsHelmet && <SEOHead {...listingsHelmet} />}
            <JsonLd data={listingPageLd} id={`listing-page-${activeTabKey}-ld-json`} />
            {!hideChrome && <Navbar />}

            <ContentWrapper id={hideChrome ? undefined : 'main-content'} className={hideChrome ? 'pt-0 pb-16 flex-grow' : 'pt-[52px] md:pt-[56px] pb-20 flex-grow'}>
                {/* 1. Hero (photo + deep-red gradient) */}
                {(!hideChrome || hero) && (
                    <ListingHero
                        breadcrumbs={heroBreadcrumbs}
                        title={hero?.title ?? resolvedTitle}
                        subtitle={hero?.subtitle ?? resolvedSubtitle}
                        count={loading ? null : displayResultCount}
                        claims={heroClaims}
                        extra={hero?.extra}
                    />
                )}

                {/* 2. White Overlapping Filter Card */}
                <ListingFilterBar
                    activeTabKey={activeTabKey}
                    categoryHref={categoryHref}
                    propertyCounts={propertyCounts}
                    searchQuery={searchQuery}
                    onSearchSubmit={setSearchQuery}
                    metroLabel={metroLabel}
                    areaOptions={areaOptions}
                    areaValue={areaSelectValue}
                    onAreaChange={(val) => setLocationFilter(val || metroLabel)}
                    minPrice={minPrice}
                    maxPrice={maxPrice}
                    onBudgetApply={(min, max) => {
                        setMinPrice(min);
                        setMaxPrice(max);
                        if (priceTier) updateParamKey('price', null);
                    }}
                    budgetPresets={budgetPresets}
                    sortBy={sortBy}
                    onSortChange={(val) => setSortBy(normalizeSortParam(val))}
                    typeFilter={typeFilter}
                    onTypeFilterChange={setTypeFilter}
                    genderFilter={genderFilter}
                    onGenderChange={(g) => updateParamKey('gender', g ?? null)}
                    furnishingFilter={furnishingFilter}
                    onFurnishingChange={setFurnishingFilter}
                    foodOn={foodOn}
                    onFoodChange={(on) => updateParamKey('food', on ? 'true' : null)}
                    plotSizeFilter={plotSizeFilter}
                    onPlotSizeChange={setPlotSizeFilter}
                    availableOptions={availableFilterOptions}
                    hasGeoCoordinates={hasGeoCoordinates}
                    showMapPanel={showMap}
                    onMapToggle={() => setMapOpen((v) => !v)}
                    activeFilterPills={activeFilterPills}
                    onClearAll={resetFilters}
                    resultCount={displayResultCount}
                    loading={loading}
                    overlapHero={!hideChrome || Boolean(hero)}
                    sidebarMode={showSidebar}
                    onStickyBottomChange={setFilterBarStickyBottom}
                />

                <div
                    className={`${showSidebar ? 'max-w-[1320px]' : 'max-w-[1200px]'} mx-auto px-4 sm:px-6 lg:px-8 pt-2`}
                >
                    {intro && <div className="mb-7">{intro}</div>}
                    {/* 3. Horizontally Scrollable Area Text Tabs with Counts & Red Underline */}
                    {areaChipsWithHref.length > 0 && (
                        <nav
                            aria-label="Popular areas"
                            className="mb-7 flex items-center gap-6 border-b border-line overflow-x-auto no-scrollbar"
                        >
                            {areaChipsWithHref.map((chip) => {
                                const isCurrentArea =
                                    searchQuery.trim().toLowerCase() === chip.name.toLowerCase() ||
                                    locationFilter.trim().toLowerCase() === chip.name.toLowerCase() ||
                                    location.pathname === chip.href;
                                return (
                                    <Link
                                        key={`${chip.name}-${chip.href}`}
                                        to={chip.href}
                                        aria-current={isCurrentArea ? 'page' : undefined}
                                        className={`min-h-[42px] pb-2.5 text-sm whitespace-nowrap inline-flex items-center gap-1.5 border-b-2 -mb-px transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2 ${
                                            isCurrentArea
                                                ? 'border-red text-ink font-semibold'
                                                : 'border-transparent text-slate font-medium hover:text-ink hover:border-line'
                                        }`}
                                    >
                                        <span>{chip.name}</span>
                                        <span className="tabular-nums text-xs text-slate">
                                            {chip.count}
                                        </span>
                                    </Link>
                                );
                            })}
                        </nav>
                    )}

                    {/* 4. Featured Highlight Card */}
                    {!loading &&
                        propertyListOrdered.length > 0 &&
                        !hideChrome &&
                        activeFilterPills.length === 0 && (
                            <FeaturedPromoBanner
                                properties={propertyListOrdered}
                                launchProperty={featuredBannerProperty}
                            />
                        )}

                    {/* Desktop: filters in a left sidebar, results on the right (hidden while the map is open). */}
                    <div
                        className={
                            showSidebar ? 'lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 lg:items-start' : ''
                        }
                    >
                    {showSidebar && (
                        <ListingFilterSidebar
                            activeTabKey={activeTabKey}
                            sortBy={sortBy}
                            onSortChange={(val) => setSortBy(val)}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            onBudgetApply={(min, max) => {
                                setMinPrice(min);
                                setMaxPrice(max);
                                if (priceTier) updateParamKey('price', null);
                            }}
                            budgetPresets={budgetPresets}
                            typeFilter={typeFilter}
                            onTypeFilterChange={setTypeFilter}
                            genderFilter={genderFilter}
                            onGenderChange={(g) => updateParamKey('gender', g ?? null)}
                            sharingFilter={sharingFilter}
                            onSharingChange={setSharingFilter}
                            foodOn={foodOn}
                            onFoodChange={(on) => updateParamKey('food', on ? 'true' : null)}
                            furnishingFilter={furnishingFilter}
                            onFurnishingChange={setFurnishingFilter}
                            plotSizeFilter={plotSizeFilter}
                            onPlotSizeChange={setPlotSizeFilter}
                            availableOptions={availableFilterOptions}
                            hasActiveFilters={activeFilterPills.length > 0 || sortBy !== 'newest'}
                            onClearAll={resetFilters}
                        />
                    )}
                    <div className="min-w-0">
                    {/* 5. Results Heading */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <h2 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight tabular-nums">
                            {loading && propertyListOrdered.length === 0
                                ? `Searching ${LISTING_TAB_LABEL[activeTabKey].toLowerCase()} in ${cityLabelDisplay}...`
                                : formatResultHeading(displayResultCount, activeTabKey, cityLabelDisplay, typeFilter)}
                        </h2>
                        {loadingMore && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate">
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-red" />
                                Loading more...
                            </span>
                        )}
                    </div>

                    {/* 6. Results Grid & States */}
                    {loading && propertyListOrdered.length === 0 ? (
                        <div
                            className={`grid grid-cols-1 md:grid-cols-2 ${showSidebar ? 'xl:grid-cols-3' : 'lg:grid-cols-3'} gap-6`}
                            aria-busy="true"
                            aria-label="Loading listings"
                        >
                            {Array.from({ length: 6 }).map((_, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white rounded-[var(--radius-pdp)] border border-line overflow-hidden flex flex-col animate-pulse"
                                >
                                    <div className="w-full aspect-[4/3] bg-blush-100" />
                                    <div className="p-5 flex flex-col gap-3">
                                        <div className="h-3 w-16 bg-blush-100 rounded" />
                                        <div className="h-5 w-3/4 bg-blush-100 rounded" />
                                        <div className="h-4 w-1/2 bg-blush-100 rounded" />
                                        <div className="flex gap-2 mt-1">
                                            <div className="h-6 w-20 bg-blush-100 rounded-lg" />
                                            <div className="h-6 w-20 bg-blush-100 rounded-lg" />
                                        </div>
                                        <div className="pt-3 mt-2 border-t border-champagne/40 flex items-center justify-between">
                                            <div className="h-6 w-24 bg-blush-100 rounded" />
                                            <div className="h-10 w-28 bg-blush-100 rounded-[10px]" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="py-12">
                            <ErrorMessage message={error.message} detail={error.detail} onRetry={refetch} />
                        </div>
                    ) : (
                        <div className="space-y-10">
                            <div
                                className={
                                    showMap
                                        ? 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] items-start'
                                        : ''
                                }
                            >
                                <div
                                    className={`grid grid-cols-1 ${
                                        showMap ? 'md:grid-cols-2' : showSidebar ? 'md:grid-cols-2 xl:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-3'
                                    } gap-6`}
                                >
                                    {propertyListOrdered.length > 0 ? (
                                        propertyListOrdered.map((prop, idx) => {
                                            if (!prop || !prop.id) return null;
                                            return (
                                                <div key={`${prop.id}-${idx}`} className="h-full">
                                                    <PropertyCard
                                                        property={prop}
                                                        priority={idx === 0}
                                                        categoryLabel={isCuratedPgMode ? 'PG' : undefined}
                                                    />
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="col-span-full space-y-8">
                                            <div className="bg-pdp-surface rounded-[var(--radius-pdp)] border border-pdp-border p-8 md:p-12 text-center">
                                                <div className="w-12 h-12 rounded-full bg-pdp-bg border border-pdp-border flex items-center justify-center mx-auto mb-4">
                                                    <Search className="w-5 h-5 text-pdp-muted" />
                                                </div>
                                                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-pdp-ink mb-2">
                                                    No matching listings right now
                                                </h3>
                                                <p className="text-sm sm:text-base text-pdp-muted max-w-lg mx-auto mb-6 leading-relaxed">
                                                    No listings matched those exact filters in {cityLabelDisplay}. Clear a filter to broaden the results or ask our team on WhatsApp for upcoming availability.
                                                </p>
                                                <div className="flex flex-wrap items-center justify-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={resetFilters}
                                                        className="min-h-[44px] px-5 py-2.5 rounded-[10px] border border-pdp-border bg-pdp-bg hover:border-pdp-ink text-sm font-medium text-pdp-ink transition-colors cursor-pointer"
                                                    >
                                                        Clear filters
                                                    </button>
                                                    <a
                                                        href={emptyWhatsappHref}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-pdp-cta hover:bg-pdp-cta-hover text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
                                                    >
                                                        <MessageCircle className="w-4 h-4" />
                                                        Ask on WhatsApp
                                                    </a>
                                                </div>
                                            </div>

                                            {areaChipsWithHref.length > 0 && (
                                                <div className="bg-pdp-surface rounded-[var(--radius-pdp)] p-6 border border-pdp-border">
                                                    <h4 className="text-base font-semibold text-pdp-ink mb-4">
                                                        Browse active areas in Bangalore
                                                    </h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {areaChipsWithHref.slice(0, 8).map((area) => (
                                                            <Link
                                                                key={area.name}
                                                                to={area.href}
                                                                className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-pdp-border bg-pdp-bg text-xs sm:text-sm font-medium text-pdp-ink hover:border-pdp-ink inline-flex items-center gap-1.5"
                                                            >
                                                                <span>{area.name}</span>
                                                                <span className="text-xs text-pdp-muted tabular-nums">{area.count}</span>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {showMap && (
                                    <aside className="lg:sticky lg:top-[var(--listing-sticky-top,236px)] rounded-[var(--radius-pdp)] border border-pdp-border bg-pdp-surface overflow-hidden">
                                        <div className="px-4 py-3 border-b border-pdp-border">
                                            <p className="text-xs text-pdp-muted">Map view</p>
                                            <h3 className="text-sm font-semibold text-pdp-ink truncate">
                                                {LISTING_TAB_LABEL[activeTabKey]} in {cityLabelDisplay}
                                            </h3>
                                        </div>
                                        <div className="aspect-[4/3] bg-pdp-bg">
                                            <iframe
                                                title={`Map of listings in ${cityLabelDisplay}`}
                                                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                                                className="h-full w-full border-0"
                                                loading="lazy"
                                                referrerPolicy="no-referrer-when-downgrade"
                                            />
                                        </div>
                                    </aside>
                                )}
                            </div>

                            {hasMore && (
                                <div className="pt-4 pb-8 flex flex-col items-center">
                                    <div ref={setSentinelEl} className="h-6 w-full" aria-hidden />
                                    <button
                                        type="button"
                                        onClick={() => void loadMore()}
                                        disabled={loadingMore}
                                        className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-pdp-surface border border-pdp-border text-sm font-medium text-pdp-ink hover:border-pdp-ink transition-colors inline-flex items-center gap-2 cursor-pointer"
                                    >
                                        <span>{loadingMore ? 'Loading more...' : 'Show more listings'}</span>
                                        {!loadingMore && <ChevronDown className="w-4 h-4" />}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                    </div>
                    </div>
                </div>
            </ContentWrapper>

            {!hideChrome && <Footer />}

            {/* Floating Wishlist Shortcut */}
            {wishlist.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm">
                    <Link
                        to="/wishlist"
                        className="min-h-[52px] flex items-center justify-between px-4 py-3 bg-red-900 text-white rounded-[var(--radius-pdp)] shadow-sm border border-champagne/35"
                    >
                        <div className="flex items-center gap-3">
                            <Heart className="w-4 h-4 fill-red text-red shrink-0" />
                            <span className="text-sm font-medium tabular-nums">
                                {wishlist.length} saved {wishlist.length === 1 ? 'listing' : 'listings'}
                            </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-blush-100">
                            View wishlist
                            <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                    </Link>
                </div>
            )}
        </div>
    );
}

export default function Properties(props: PropertiesProps) {
    return <PropertiesInner {...props} />;
}
