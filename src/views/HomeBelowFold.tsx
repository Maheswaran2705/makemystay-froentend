'use client';

import dynamic from 'next/dynamic';
import { PropertyGrid } from '@/components/modules/listings/PropertyGrid';
import type { HeroSearchFilters } from '@/components/modules/search/SmartSearchBar';
import { FounderSection } from '@/components/sections/FounderSection';
import { BrowseByArea } from '@/components/sections/home/BrowseByArea';
import { HomeCtaBand } from '@/components/sections/home/HomeCtaBand';
import { HomeFaqSection } from '@/components/sections/home/HomeFaqSection';
import { HomeIntro } from '@/components/sections/home/HomeIntro';
import { HowItWorks } from '@/components/sections/home/HowItWorks';
import { Link } from '@/lib/navigation';
import type { HomeInventorySummary } from '@/lib/homePageData';
import type { ListingsCategoryKey } from '@/lib/listingsCategoryHubs';
import type { Property } from '@/types/api';

const SafetyPopup = dynamic(
    () => import('@/components/modals/SafetyPopup').then((m) => ({ default: m.SafetyPopup })),
    { ssr: false },
);

interface HomeBelowFoldProps {
    listingsCategory: ListingsCategoryKey;
    searchQuery: string;
    heroFilters: HeroSearchFilters;
    setHeroFilters: (next: HeroSearchFilters) => void;
    isSafetyPopupOpen: boolean;
    onSafetyClose: () => void;
    homeFaqs: { question: string; answer: string }[];
    homeInventory?: HomeInventorySummary;
    initialProperties?: Property[];
    initialLaunchProperty?: Property | null;
    initialBannerPgProperty?: Property | null;
}

export function HomeBelowFold({
    listingsCategory,
    searchQuery,
    heroFilters,
    isSafetyPopupOpen,
    onSafetyClose,
    homeFaqs,
    homeInventory,
    initialProperties,
    initialLaunchProperty,
    initialBannerPgProperty,
}: HomeBelowFoldProps) {
    return (
        <>
            <PropertyGrid
                category={listingsCategory}
                searchQuery={searchQuery}
                cardVariant="project"
                filters={heroFilters}
                // No setFilters: the hero already has the search + filters, so the second
                // filter bar that used to render here is not shown.
                initialProperties={initialProperties}
                initialLaunchProperty={initialLaunchProperty}
                initialBannerPgProperty={initialBannerPgProperty}
            />

            {homeInventory?.areaTiles && homeInventory.areaTiles.length > 0 && (
                <BrowseByArea tiles={homeInventory.areaTiles} />
            )}

            <HomeIntro summary={homeInventory} />

            <HowItWorks tokenEnabledCount={homeInventory?.tokenEnabledCount ?? 0} />

            <FounderSection bgClass="bg-page" />

            <HomeCtaBand />

            <section
                aria-labelledby="home-area-directory-heading"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-slate-200/70"
            >
                <h2 id="home-area-directory-heading" className="text-lg font-bold text-slate-900 mb-4">
                    Explore Flats for Rent &amp; Boys/Girls PGs Across Bangalore
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                    <div>
                        <h3 className="font-bold text-slate-800 mb-2">Flats for Rent by Area</h3>
                        <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-slate-600">
                            {[
                                // Only areas with live listings — empty area pages are noindex.
                                { label: 'Rent in Whitefield', to: '/rent/whitefield' },
                                { label: 'Rent in Marathahalli', to: '/rent/marathahalli' },
                                { label: 'Rent in Bellandur', to: '/rent/bellandur' },
                                { label: 'Rent in HSR Layout', to: '/rent/hsr-layout' },
                                { label: 'Rent in BTM Layout', to: '/rent/btm' },
                                { label: 'Rent in Kadubeesanahalli', to: '/rent/kadubeesanahalli' },
                                { label: 'Rent in Electronic City', to: '/rent/electronic-city' },
                                { label: 'Rent in Mahadevapura', to: '/rent/mahadevapura' },
                                { label: 'Rent in Hebbal', to: '/rent/hebbal' },
                            ].map((item) => (
                                <li key={item.to}>
                                    <Link to={item.to} className="hover:text-brand-red hover:underline">
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 mb-2">Boys PG by Area</h3>
                        <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-slate-600">
                            {[
                                { label: 'Boys PG in Marathahalli', to: '/pg-for-boys-in-marathahalli' },
                                { label: 'Boys PG in Whitefield', to: '/pg-for-boys-in-whitefield' },
                                { label: 'Boys PG in BTM Layout', to: '/pg-for-boys-in-btm' },
                                { label: 'Boys PG in Bellandur', to: '/pg-for-boys-in-bellandur' },
                                { label: 'Boys PG in Kadubeesanahalli', to: '/pg-for-boys-in-kadubeesanahalli' },
                                { label: 'Boys PG in HSR Layout', to: '/pg-for-boys-in-hsr-layout' },
                                { label: 'Boys PG in AECS Layout', to: '/pg-for-boys-in-aecs-layout' },
                                { label: 'Boys PG in Electronic City', to: '/pg-for-boys-in-electronic-city' },
                                { label: 'Boys PG in Koramangala', to: '/pg-for-boys-in-koramangala' },
                                { label: 'Boys PG in Bommanahalli', to: '/pg-for-boys-in-bommanahalli' },
                                { label: 'Boys PG in Mahadevapura', to: '/pg-for-boys-in-mahadevapura' },
                            ].map((item) => (
                                <li key={item.to}>
                                    <Link to={item.to} className="hover:text-brand-red hover:underline">
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 mb-2">Girls PG by Area</h3>
                        <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-slate-600">
                            {[
                                { label: 'Girls PG in Marathahalli', to: '/pg-for-girls-in-marathahalli' },
                                { label: 'Girls PG in Whitefield', to: '/pg-for-girls-in-whitefield' },
                                { label: 'Girls PG in BTM Layout', to: '/pg-for-girls-in-btm' },
                                { label: 'Girls PG in Bellandur', to: '/pg-for-girls-in-bellandur' },
                                { label: 'Girls PG in Kadubeesanahalli', to: '/pg-for-girls-in-kadubeesanahalli' },
                                { label: 'Girls PG in HSR Layout', to: '/pg-for-girls-in-hsr-layout' },
                                { label: 'Girls PG in AECS Layout', to: '/pg-for-girls-in-aecs-layout' },
                                { label: 'Girls PG in Electronic City', to: '/pg-for-girls-in-electronic-city' },
                                { label: 'Girls PG in Koramangala', to: '/pg-for-girls-in-koramangala' },
                                { label: 'Girls PG in Bommanahalli', to: '/pg-for-girls-in-bommanahalli' },
                                { label: 'Girls PG in Mahadevapura', to: '/pg-for-girls-in-mahadevapura' },
                            ].map((item) => (
                                <li key={item.to}>
                                    <Link to={item.to} className="hover:text-brand-red hover:underline">
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            <HomeFaqSection items={homeFaqs} />

            <SafetyPopup isOpen={isSafetyPopupOpen} onClose={onSafetyClose} />
        </>
    );
}
