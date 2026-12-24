import { FeaturedProjectCard } from '@/components/modules/listings/FeaturedProjectCard';
import { FeaturedPromoBanner } from '@/components/modules/listings/FeaturedPromoBanner';
import { FeaturedPropertyFiltersBar } from '@/components/modules/listings/FeaturedPropertyFiltersBar';
import { LaunchTrustBar } from '@/components/modules/listings/LaunchTrustBar';
import { MobilePropertyCarousel } from '@/components/modules/listings/MobilePropertyCarousel';
import { PropertyCard } from '@/components/modules/listings/PropertyCard';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useProperties, useProperty } from '@/hooks';
import { FEATURED_LAUNCH, FEATURED_LISTINGS_BANNER } from '@/data/featuredLaunch';
import { buildFeaturedCarouselRows, findFeaturedLaunchProperty } from '@/lib/featuredLaunch';

import type { HeroSearchFilters } from '@/components/modules/search/SmartSearchBar';
import { buildFeaturedExploreUrl, heroFiltersToApiParams } from '@/lib/heroFilterUtils';
import type { PaginationParams, Property } from '@/types/api';
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, IndianRupee, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from '@/lib/navigation';

interface PropertyGridProps {
    category: 'pg' | 'rent' | 'buy' | 'plot' | 'all';
    searchQuery: string;
    cardVariant?: 'default' | 'project';
    filters?: HeroSearchFilters;
    setFilters?: (next: HeroSearchFilters) => void;
    initialProperties?: Property[];
    initialLaunchProperty?: Property | null;
    initialBannerPgProperty?: Property | null;
}

export function PropertyGrid({
    category,
    searchQuery,
    cardVariant = 'default',
    filters,
    setFilters,
    initialProperties,
    initialLaunchProperty,
    initialBannerPgProperty,
}: PropertyGridProps) {
    const navigate = useNavigate();
    const sliderRef = useRef<HTMLDivElement | null>(null);
    const params = useMemo((): PaginationParams => {
        const apiBase = heroFiltersToApiParams(filters, {
            category: category !== 'all' ? category : undefined,
            search: searchQuery.trim() || undefined,
            limit: cardVariant === 'project' ? 24 : 20,
            sort_by: 'review_count_desc',
        });
        return apiBase as PaginationParams;
    }, [category, searchQuery, filters, cardVariant]);

    const { properties, loading, error } = useProperties(params, { initialProperties });

    const safeProperties = Array.isArray(properties) ? properties : [];
    
    const sortedProperties = useMemo(() => {
        const priorityIds = [239, 272, 286, 218];
        const priorityProperties = priorityIds
            .map(id => safeProperties.find(property => Number(property.id) === id))
            .filter(Boolean) as typeof safeProperties;
        
        const remainingProperties = safeProperties.filter(
            property => !priorityIds.includes(Number(property.id))
        );
        
        return [
            ...priorityProperties,
            ...remainingProperties,
        ];
    }, [safeProperties]);

    const amenityGenderFiltered = useMemo(() => {
        return sortedProperties.filter((p) => {
            if (filters?.amenity) {
                if (filters.amenity === 'wifi' && !p.wifi) return false;
                if (filters.amenity === 'food' && !p.food) return false;
                if (filters.amenity === 'parking' && !p.parking) return false;
                if (filters.amenity === 'ac') {
                    const text = `${p.title} ${p.description} ${(p.features || []).join(' ')}`.toLowerCase();
                    if (!text.includes('ac') && !text.includes('air condition')) return false;
                }
            }
            if (filters?.gender) {
                const text = `${p.title} ${p.description} ${(p.features || []).join(' ')}`.toLowerCase();
                if (filters.gender === 'male' && !text.includes('male') && !text.includes('boys')) return false;
                if (filters.gender === 'female' && !text.includes('female') && !text.includes('girls')) return false;
                if (filters.gender === 'unisex' && !text.includes('unisex') && !text.includes('co-ed') && !text.includes('coed')) return false;
            }
            return true;
        });
    }, [sortedProperties, filters]);

    const { property: fetchedLaunchProperty } = useProperty(
        cardVariant === 'project' ? FEATURED_LAUNCH.propertyId : null,
        initialLaunchProperty,
        { summary: true },
    );

    const launchProperty = useMemo(
        () =>
            findFeaturedLaunchProperty(amenityGenderFiltered) ??
            (cardVariant === 'project' ? fetchedLaunchProperty ?? initialLaunchProperty ?? null : null),
        [amenityGenderFiltered, cardVariant, fetchedLaunchProperty, initialLaunchProperty],
    );

    const { property: fetchedBannerPgProperty } = useProperty(
        cardVariant === 'project' ? FEATURED_LISTINGS_BANNER.propertyId : null,
        initialBannerPgProperty,
        { summary: true },
    );

    const bannerProperties = useMemo(() => {
        if (cardVariant !== 'project') return safeProperties;
        const extra = fetchedBannerPgProperty ?? initialBannerPgProperty;
        if (!extra) return safeProperties;
        if (safeProperties.some((p) => String(p.id) === String(extra.id))) return safeProperties;
        return [extra, ...safeProperties];
    }, [cardVariant, safeProperties, fetchedBannerPgProperty, initialBannerPgProperty]);

    const projectDisplayRows = useMemo(() => {
        if (cardVariant !== 'project') return [];
        const base = amenityGenderFiltered.length ? amenityGenderFiltered : [];
        return buildFeaturedCarouselRows(base, launchProperty, 24);
    }, [cardVariant, amenityGenderFiltered, launchProperty]);

    // Filter for the home page (limit to 4)
    const filteredProperties = amenityGenderFiltered.slice(0, 4);

    const [scrollProgress, setScrollProgress] = useState(0);
    const [atStart, setAtStart] = useState(true);
    const [atEnd, setAtEnd] = useState(false);

    const updateScrollState = useCallback(() => {
        const el = sliderRef.current;
        if (!el) return;
        const max = el.scrollWidth - el.clientWidth;
        setAtStart(el.scrollLeft <= 4);
        setAtEnd(el.scrollLeft >= max - 4);
        // Share of the row seen so far (visible width + scrolled distance).
        setScrollProgress(el.scrollWidth ? Math.min(1, (el.scrollLeft + el.clientWidth) / el.scrollWidth) : 1);
    }, []);

    useEffect(() => {
        updateScrollState();
        window.addEventListener('resize', updateScrollState);
        return () => window.removeEventListener('resize', updateScrollState);
    }, [updateScrollState, projectDisplayRows.length]);

    /** Scroll by one "page" of cards (whole cards stay aligned thanks to snap). */
    const slideBy = (dir: 'left' | 'right') => {
        const el = sliderRef.current;
        if (!el) return;
        const card = el.querySelector<HTMLElement>('[data-card]');
        const step = card ? card.offsetWidth + 20 : 320;
        const perView = Math.max(1, Math.floor((el.clientWidth + 20) / step));
        el.scrollBy({ left: (dir === 'right' ? 1 : -1) * step * perView, behavior: 'smooth' });
    };

    const viewAllPath = '/properties';

    const activeFilters: HeroSearchFilters = filters ?? {
        city: 'bangalore',
        property_type: '',
        amenity: '',
        gender: '',
        move_in: '',
    };

    const handleExplore = (overrideFilters?: Partial<HeroSearchFilters>) => {
        const path = buildFeaturedExploreUrl(
            { ...activeFilters, ...overrideFilters },
            searchQuery,
            category === 'all' ? 'all' : 'pg'
        );
        navigate(path);
    };

    if (loading) {
        return (
            <section className="py-20 bg-slate-50">
                <div className="flex justify-center">
                    <LoadingSpinner message="Loading latest listings..." />
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 flex justify-center">
                    <div className="max-w-md w-full bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <ErrorMessage
                            message="Failed to load properties"
                            detail={error.message}
                        />
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section
            id="featured-listings"
            className="py-12 md:py-20 bg-page border-t border-line pb-32 md:pb-24 scroll-mt-28 md:scroll-mt-24"
        >
            {/* Section Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {cardVariant === 'project' && setFilters && (
                    <FeaturedPropertyFiltersBar
                        filters={activeFilters}
                        onFiltersChange={setFilters}
                        onExplore={handleExplore}
                    />
                )}

                {cardVariant === 'project' && (
                    <FeaturedPromoBanner
                        properties={bannerProperties}
                        launchProperty={launchProperty}
                    />
                )}

                {cardVariant === 'project' && <LaunchTrustBar />}

                {cardVariant === 'project' ? (
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 md:mb-8">
                        <div className="max-w-2xl">
                            <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-red">
                                <span className="h-px w-6 bg-red" aria-hidden="true" />
                                Handpicked stays
                            </p>
                            <h2 className="font-heading text-[28px] sm:text-4xl md:text-[2.6rem] font-bold leading-[1.1] tracking-tight text-ink">
                                Featured PGs &amp; co-living in Bangalore
                            </h2>
                            <p className="mt-2 text-sm md:text-base text-slate">
                                Real photos, upfront rent and zero brokerage. Swipe to explore.
                            </p>
                        </div>
                        <div className="flex items-center gap-3 self-start sm:self-auto">
                            <Link
                                to={viewAllPath}
                                className="group hidden md:inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-red transition-colors"
                            >
                                View all
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                            <div className="hidden md:flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => slideBy('left')}
                                    disabled={atStart}
                                    className="h-11 w-11 rounded-full border border-line bg-white flex items-center justify-center text-ink transition-all hover:bg-ink hover:text-white hover:border-ink disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink disabled:hover:border-line disabled:cursor-not-allowed cursor-pointer"
                                    aria-label="Previous properties"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => slideBy('right')}
                                    disabled={atEnd}
                                    className="h-11 w-11 rounded-full border border-line bg-white flex items-center justify-center text-ink transition-all hover:bg-ink hover:text-white hover:border-ink disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink disabled:hover:border-line disabled:cursor-not-allowed cursor-pointer"
                                    aria-label="Next properties"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-5 md:mb-6 gap-3 md:gap-4">
                    <div className="max-w-3xl">
                        <h2 className="text-2xl md:text-3xl font-semibold text-stone-900 mb-1 md:mb-2 tracking-tight">
                            Featured PGs near you
                        </h2>
                        <p className="text-stone-500 text-sm md:text-base">
                            Verified listings with real photos and transparent pricing
                        </p>
                    </div>
                    <Link
                        to={viewAllPath}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-stone-700 hover:text-brand-red transition-colors"
                    >
                        View All Properties
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
                )}
            </div>

            {cardVariant === 'project' ? (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {projectDisplayRows.length > 0 ? (
                        <>
                            <div
                                ref={sliderRef}
                                onScroll={updateScrollState}
                                className="-mx-4 px-4 sm:mx-0 sm:px-0 -my-3 py-3 flex gap-4 md:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth scroll-px-4 sm:scroll-px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                aria-label="Featured PGs and co-living"
                                role="region"
                            >
                                {projectDisplayRows.map((prop, idx) => (
                                    <div
                                        key={prop.id}
                                        data-card
                                        className="snap-start shrink-0 w-[78%] sm:w-[calc((100%-16px)/2)] md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)]"
                                    >
                                        <FeaturedProjectCard property={prop} rank={idx + 1} />
                                    </div>
                                ))}
                            </div>
                            {/* Scroll progress */}
                            <div className="mt-5 h-1 w-full max-w-xs mx-auto rounded-full bg-line overflow-hidden" aria-hidden="true">
                                <div
                                    className="h-full rounded-full bg-red transition-[width] duration-300"
                                    style={{ width: `${Math.max(scrollProgress * 100, 8)}%` }}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-12">
                            <h3 className="text-xl font-semibold text-slate-900">No properties found</h3>
                            <p className="text-slate-500 mt-2">Try adjusting your search criteria</p>
                        </div>
                    )}
                </div>
            ) : (
                <MobilePropertyCarousel properties={filteredProperties} />
            )}

            {/* Desktop listing area (default variant) */}
            {cardVariant !== 'project' && (
            <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
                        {filteredProperties.length > 0 ? (
                            filteredProperties.map((prop) => <PropertyCard key={prop.id} property={prop} />)
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <h3 className="text-xl font-semibold text-slate-900">No properties found</h3>
                                <p className="text-slate-500 mt-2">Try adjusting your search criteria</p>
                            </div>
                        )}
                    </div>
            </div>
            )}

            <div className={`mt-8 md:mt-12 flex justify-center px-4 ${cardVariant === 'project' ? 'md:hidden' : ''}`}>
                <Link to={viewAllPath} className="flex items-center gap-2 px-8 py-4 bg-white/95 border border-stone-300/80 text-stone-900 font-semibold rounded-xl hover:bg-stone-50 hover:border-stone-400/70 transition-all shadow-sm hover:shadow-md group w-full md:w-auto justify-center">
                    View All Properties
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>

            {cardVariant !== 'project' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 md:mt-14">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                    <div className="rounded-2xl border border-stone-200 bg-white/95 p-4">
                        <div className="flex items-center gap-2 text-stone-900 mb-1.5">
                            <BadgeCheck className="w-4 h-4 text-emerald-600" aria-hidden />
                            <p className="text-sm font-medium">Verified listings</p>
                        </div>
                        <p className="text-xs text-stone-600">Listings pass photo, operator and price checks before going live.</p>
                    </div>
                    <div className="rounded-2xl border border-stone-200 bg-white/95 p-4">
                        <div className="flex items-center gap-2 text-stone-900 mb-1.5">
                            <IndianRupee className="w-4 h-4 text-brand-gold" aria-hidden />
                            <p className="text-sm font-medium">Zero brokerage</p>
                        </div>
                        <p className="text-xs text-stone-600">No hidden fees or middlemen during booking.</p>
                    </div>
                    <div className="rounded-2xl border border-stone-200 bg-white/95 p-4">
                        <div className="flex items-center gap-2 text-stone-900 mb-1.5">
                            <ShieldCheck className="w-4 h-4 text-blue-600" aria-hidden />
                            <p className="text-sm font-medium">Real reviews</p>
                        </div>
                        <p className="text-xs text-stone-600">Only verified tenants can rate listed properties.</p>
                    </div>
                </div>
            </div>
            )}
        </section>
    );
}
