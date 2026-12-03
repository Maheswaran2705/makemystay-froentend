'use client';

import { useCallback, useMemo, useState } from 'react';
import { Link } from '@/lib/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SEOHead } from '@/components/seo/SEOHead';
import { JsonLd } from '@/components/seo/JsonLd';
import { QuickAnswersBlock } from '@/components/seo/QuickAnswersBlock';
import { FaqSection } from '@/components/seo/FaqSection';
import { PG_LOCATIONS } from '@/data/pgLocations';
import {
    computePgLocalityStats,
    formatInrRange,
    type PgLocalityStats,
} from '@/lib/listingInventoryStats';
import { buildPageSEO, pgBangaloreHubSeo } from '@/lib/seo';
import { buildPgHubItemListSchema, buildPgLocationCombinedGraph } from '@/lib/schema';
import type { Property } from '@/types/api';
import Properties from '@/views/Properties';
import { MapPin, ChevronRight } from 'lucide-react';

const APPROVED_TOP_LOCATION_SLUGS = [
    'koramangala',
    'whitefield',
    'marathahalli',
    'hsr-layout',
    'bellandur',
    'electronic-city',
    'btm',
    'indiranagar',
    'brookefield',
    'kadubeesanahalli',
    'jayanagar',
    'jp-nagar',
    'mahadevapura',
    'hebbal',
    'bommanahalli',
    'halasuru',
    'aecs-layout',
    'beml-layout',
] as const;

function buildBangaloreHubFaqs(stats: PgLocalityStats | null) {
    const minRent = stats?.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const maxRent = stats?.maxPrice != null ? `₹${stats.maxPrice.toLocaleString('en-IN')}` : null;
    const countText =
        stats && stats.count > 0
            ? `${stats.count} active verified PG listings`
            : 'verified PG listings';

    const sharingDetails: string[] = [];
    if (stats?.double) {
        sharingDetails.push(
            `twin-sharing rooms currently range from ${formatInrRange(stats.double.min, stats.double.max)}/month`
        );
    }
    if (stats?.single) {
        sharingDetails.push(
            `private single rooms range from ${formatInrRange(stats.single.min, stats.single.max)}/month`
        );
    }
    const sharingSentence = sharingDetails.length
        ? ` Across active listings, ${sharingDetails.join(', while ')}.`
        : '';

    const avgRentAnswer =
        minRent && maxRent
            ? `Active verified PG stays on MakeMyStay in Bangalore currently start from ${minRent}/month and go up to ${maxRent}/month depending on locality, sharing type, meals, and AC.${sharingSentence} Central and startup hubs such as Koramangala, Indiranagar, and HSR Layout generally sit at the higher end, while corridors like Electronic City, BTM Layout, Bommanahalli, and parts of Marathahalli offer more budget-friendly options.`
            : 'PG rent in Bangalore varies widely by locality, room sharing configuration (single, double, or triple sharing), air conditioning, and meal inclusions. Central and startup hubs such as Koramangala, Indiranagar, and HSR Layout generally sit higher, while corridors like Electronic City, BTM Layout, Bommanahalli, and parts of Marathahalli offer more budget-friendly options.';

    const affordableAnswer = minRent
        ? `Entry-level verified PG stays on MakeMyStay in Bangalore currently start from ${minRent}/month, typically for shared rooms in value-focused corridors such as Electronic City, BTM Layout, Bommanahalli, Marathahalli, and parts of Hebbal. Monthly rent depends on sharing configuration (triple or double sharing) and whether meals or AC are included.`
        : 'More affordable PG stays in Bangalore are typically found in value-focused corridors such as Electronic City, BTM Layout, Bommanahalli, Marathahalli, and parts of Hebbal. Monthly rent depends on room sharing configuration and whether meals or AC are included.';

    return [
        {
            question: 'What is the average PG rent in Bangalore?',
            answer: avgRentAnswer,
        },
        {
            question: 'Which areas in Bangalore have the best PGs for IT professionals?',
            answer: `Popular areas for IT professionals in Bangalore include Whitefield and Brookefield (near ITPL and EPIP Zone), Marathahalli, Kadubeesanahalli, and Bellandur (along the Outer Ring Road corridor near Prestige Tech Park, RMZ Ecoworld, and Embassy TechVillage), Electronic City (near Infosys and Wipro), Hebbal (for Manyata Tech Park commuters), and HSR Layout (convenient access to ORR and startup hubs). MakeMyStay currently features ${countText} across Bangalore with real photos and transparent pricing.`,
        },
        {
            question: 'How much security deposit is required for a PG in Bangalore?',
            answer: "Most PGs in Bangalore typically ask for a refundable security deposit equal to 1 to 2 months' rent, though exact amounts vary by operator and room category. Some managed co-living properties offer lower deposit options, so always verify the deposit, lock-in period, and notice terms on the listing before booking.",
        },
        {
            question: 'What amenities should I look for in a good PG in Bangalore?',
            answer: 'Key amenities to check in a Bangalore PG include reliable high-speed WiFi, power backup, CCTV surveillance, regular housekeeping, laundry or washing machine access, clean attached or shared washrooms, and furnished rooms with a bed and wardrobe. Meal inclusions (breakfast, lunch, or dinner), air conditioning, and gym access vary by property and rent tier.',
        },
        {
            question: 'What is the difference between a PG and co-living space in Bangalore?',
            answer: 'A traditional PG (Paying Guest) typically offers furnished shared rooms, WiFi, and set daily meals at lower monthly rents. A co-living space is a professionally managed stay with standardized housekeeping, utility billing, app-based support, common lounges, and flexible terms, usually priced in the mid-to-premium range depending on locality and room type. MakeMyStay lists both verified PGs and co-living spaces across Bangalore.',
        },
        {
            question: 'Are there good PGs for girls and women in Bangalore?',
            answer: "Yes, MakeMyStay lists verified women-only PGs and co-living stays across major Bangalore neighbourhoods including Koramangala, HSR Layout, Marathahalli, Whitefield, Indiranagar, and BTM Layout. Security features such as CCTV, biometric access, and on-site warden support — as well as entry timings and guest policies — vary by property, so check each listing's amenities and confirm house rules during your visit.",
        },
        {
            question: 'How do I find a verified PG in Bangalore without a broker?',
            answer: 'To find a verified PG in Bangalore without paying brokerage: (1) Browse zero-brokerage verified listings on MakeMyStay with real photos and transparent monthly rent. (2) Filter by workplace locality, room sharing type, budget, and amenities. (3) Schedule a visit directly through the platform. (4) Confirm meal timings, electricity charges, deposit, and notice period before moving in.',
        },
        {
            question: 'What is the most affordable PG available in Bangalore?',
            answer: affordableAnswer,
        },
    ];
}

interface PGBangaloreHubProps {
    initialProperties?: Property[];
    initialTotalCount?: number;
    /** Live city-wide PG stats for the title/description (fetched on the server). */
    seoStats?: PgLocalityStats | null;
    initialPropertyCounts?: Record<string, number>;
}

export default function PGBangaloreHub({
    initialProperties,
    initialTotalCount,
    seoStats,
    initialPropertyCounts,
}: PGBangaloreHubProps = {}) {
    const hubStats = useMemo(
        () =>
            initialProperties?.length
                ? computePgLocalityStats(initialProperties, initialTotalCount)
                : (seoStats ?? null),
        [initialProperties, initialTotalCount, seoStats]
    );

    const helmet = useMemo(() => buildPageSEO(pgBangaloreHubSeo(hubStats)), [hubStats]);
    const hubFaqs = useMemo(() => buildBangaloreHubFaqs(hubStats), [hubStats]);
    const breadcrumbItems = [
        { name: 'Home', path: '/' },
        { name: 'PG', path: '/pg' },
        { name: 'PG in Bangalore', path: '/pg/bangalore' },
    ];
    const combinedLd = useMemo(
        () => buildPgLocationCombinedGraph(hubFaqs, breadcrumbItems, 'Bangalore'),
        [hubFaqs]
    );

    const [hubListingsForSeo, setHubListingsForSeo] = useState<Property[]>(() =>
        (initialProperties ?? []).slice(0, 24)
    );
    const onDisplayedListingsForSeo = useCallback((list: Property[]) => {
        setHubListingsForSeo((prev) => {
            if (
                prev.length === list.length &&
                prev.every((p, i) => p.id === list[i]?.id)
            ) {
                return prev;
            }
            return list;
        });
    }, []);

    const itemListLd = useMemo(
        () =>
            buildPgHubItemListSchema(hubListingsForSeo, {
                name: 'PG listings in Bangalore',
                description:
                    'Verified paying guest stays in Bengaluru — same URLs as on-page listing cards.',
            }),
        [hubListingsForSeo]
    );

    const topSlugs = useMemo(() => {
        const bySlug = new Map(PG_LOCATIONS.map((loc) => [loc.slug, loc]));
        return APPROVED_TOP_LOCATION_SLUGS.map((slug) => bySlug.get(slug)).filter(
            (loc): loc is NonNullable<typeof loc> => Boolean(loc)
        );
    }, []);

    const quickAnswerPriceSummary = useMemo(() => {
        if (hubStats?.minPrice != null && hubStats?.maxPrice != null) {
            return `${formatInrRange(hubStats.minPrice, hubStats.maxPrice)}/mo across active listings (varies by locality, sharing, AC & meals)`;
        }
        if (hubStats?.minPrice != null) {
            return `Starting from ₹${hubStats.minPrice.toLocaleString('en-IN')}/mo (varies by locality, sharing, AC & meals)`;
        }
        return 'Varies by locality, room sharing type, AC, and meal inclusions';
    }, [hubStats]);

    return (
        <div className="min-h-screen bg-page text-ink font-sans flex flex-col">
            <SEOHead {...helmet} />
            <JsonLd data={combinedLd} id="pg-bangalore-hub-ld-json" />
            {itemListLd ? <JsonLd data={itemListLd} id="pg-bangalore-itemlist-ld-json" /> : null}
            <Navbar />

            <main id="main-content" className="flex-grow pt-[52px] md:pt-[56px] pb-16">
                <Properties
                    hideChrome
                    curatedPgOnly
                    initialCategory="pg"
                    initialCity="Bangalore"
                    pageTitle="PG in Bangalore"
                    pageSubtitle="Verified PGs and coliving homes across Bangalore — filter by area, budget, and amenities."
                    initialProperties={initialProperties}
                    initialTotalCount={initialTotalCount}
                    initialPropertyCounts={initialPropertyCounts}
                    hero={{
                        breadcrumbs: [
                            { name: 'Home', path: '/' },
                            { name: 'PG in Bangalore' },
                        ],
                        title: 'PG in Bangalore',
                        subtitle: 'Verified PGs and coliving homes across Bangalore — filter by area, budget, and amenities.',
                    }}
                    onDisplayedListingsForSeo={onDisplayedListingsForSeo}
                />

                {/* ── SEO CONTENT & AREA GUIDES (BELOW THE FOLD) ── */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 space-y-16">
                    
                    {/* Area Navigation Grid */}
                    <section aria-labelledby="top-areas-heading">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                            <div>
                                <h2 id="top-areas-heading" className="text-2xl font-extrabold text-slate-900 tracking-tight">
                                    Browse by Top Locations
                                </h2>
                                <p className="text-slate-500 mt-1 text-sm md:text-base">
                                    Explore all 18 active Bangalore PG neighbourhoods with live listings and local guides.
                                </p>
                            </div>
                            <div className="flex gap-4 text-sm font-bold text-brand-red">
                                <Link to="/pg-with-wifi" className="hover:underline">WiFi Stays →</Link>
                                <Link to="/pg-with-food" className="hover:underline">Food Included →</Link>
                            </div>
                        </div>
                        
                        <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4" aria-label="PG areas">
                            {topSlugs.map((loc) => (
                                <Link
                                    key={loc.slug}
                                    to={`/pg/${loc.slug}`}
                                    className="group flex flex-col p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-brand-red/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <MapPin className="w-4 h-4 text-slate-400 group-hover:text-brand-red transition-colors" />
                                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-all" />
                                    </div>
                                    <span className="text-sm font-bold text-slate-800 group-hover:text-brand-red transition-colors">
                                        PG in {loc.name}
                                    </span>
                                </Link>
                            ))}
                        </nav>
                    </section>

                    {/* Authority Content / Guide */}
                    <article className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start pt-12 border-t border-slate-200/60">
                        <div className="lg:col-span-2 space-y-10">
                            <div className="prose prose-slate prose-lg max-w-none">
                                <h2 className="text-3xl font-black text-slate-900 leading-tight">
                                    Choosing the Right PG in Bangalore (2026 Guide)
                                </h2>
                                <p className="text-slate-600 leading-relaxed">
                                    Bangalore remains India&apos;s largest hub for managed paying guest (PG) and coliving stays.
                                    From budget-friendly shared PGs with daily meals to professionally managed{' '}
                                    <strong>coliving spaces</strong> with high-speed WiFi, housekeeping, and flexible terms,
                                    picking the right neighbourhood makes the biggest difference to your daily commute and monthly budget.
                                </p>
                                <p className="text-slate-600 leading-relaxed">
                                    Whether you work near <strong>ITPL Whitefield</strong>, the{' '}
                                    <strong>Outer Ring Road (ORR)</strong> tech belt, <strong>Electronic City</strong>,{' '}
                                    <strong>Manyata Tech Park</strong>, or study near <strong>Christ University</strong>,
                                    MakeMyStay.ai helps you compare verified PG listings with real photos, transparent rent,
                                    and zero brokerage.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                                    <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                                        <span className="w-1.5 h-4 bg-blue-500 rounded-full" />
                                        East &amp; ORR IT Corridor
                                    </h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        <strong>Whitefield, Brookefield, Marathahalli, Kadubeesanahalli, Bellandur &amp; Mahadevapura:</strong>{' '}
                                        Best for ITPL, EPIP Zone, Prestige Tech Park, RMZ Ecoworld, and Embassy TechVillage.
                                        Whitefield and Mahadevapura connect via the <strong>Namma Metro Purple Line</strong>, while ORR commutes benefit from the upcoming Blue Line.
                                    </p>
                                </div>
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                                    <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                                        <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
                                        South &amp; Startup Belt
                                    </h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        <strong>Koramangala, HSR Layout, BTM Layout, Electronic City, Bommanahalli, Jayanagar &amp; JP Nagar:</strong>{' '}
                                        Strong mix of startup hubs, colleges, and value stays. Served by the{' '}
                                        <strong>Yellow Line</strong> (Silk Board, BTM, Bommanahalli &amp; Electronic City) and{' '}
                                        <strong>Green Line</strong> (Jayanagar &amp; JP Nagar).
                                    </p>
                                </div>
                                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                                    <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                                        <span className="w-1.5 h-4 bg-emerald-500 rounded-full" />
                                        Central &amp; North Hubs
                                    </h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        <strong>Indiranagar, Halasuru &amp; Hebbal:</strong> Indiranagar and Halasuru sit directly on the{' '}
                                        <strong>Purple Line</strong> for quick central-to-east travel, while Hebbal connects North Bangalore,
                                        Manyata Tech Park, and Kempegowda International Airport via Bellary Road and ORR.
                                    </p>
                                </div>
                            </div>
                            
                            <QuickAnswersBlock locationName="Bangalore" priceSummary={quickAnswerPriceSummary} />
                            
                            <FaqSection
                                title="Frequently asked — PG in Bangalore"
                                items={hubFaqs}
                                titleAdornment={<MapPin className="h-5 w-5 text-brand-red shrink-0" aria-hidden />}
                            />
                        </div>

                        {/* Sidebar */}
                        <aside className="space-y-6 lg:sticky lg:top-28">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Live Rent Snapshot</h4>
                                <ul className="space-y-4">
                                    <li className="flex justify-between items-center text-sm">
                                        <span className="text-slate-600 font-medium">Starting Rent</span>
                                        <span className="text-slate-900 font-bold">
                                            {hubStats?.minPrice != null
                                                ? `₹${hubStats.minPrice.toLocaleString('en-IN')}/mo`
                                                : 'Varies by area'}
                                        </span>
                                    </li>
                                    <li className="flex justify-between items-center text-sm">
                                        <span className="text-slate-600 font-medium">Twin Sharing</span>
                                        <span className="text-slate-900 font-bold">
                                            {hubStats?.double
                                                ? formatInrRange(hubStats.double.min, hubStats.double.max)
                                                : 'Varies by locality'}
                                        </span>
                                    </li>
                                    <li className="flex justify-between items-center text-sm">
                                        <span className="text-slate-600 font-medium">Single Room</span>
                                        <span className="text-slate-900 font-bold">
                                            {hubStats?.single
                                                ? formatInrRange(hubStats.single.min, hubStats.single.max)
                                                : 'Varies by locality'}
                                        </span>
                                    </li>
                                </ul>
                                <p className="mt-4 text-[11px] text-slate-400 italic">
                                    *Computed from active Bangalore PG listings — varies by locality, AC, and meal inclusions.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Also Read</h4>
                                <ul className="space-y-3">
                                    <li>
                                        <Link to="/pg-vs-flat-bangalore" className="text-sm font-bold text-brand-red hover:underline flex items-center justify-between">
                                            PG vs Flat Comparison
                                            <ChevronRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/blog/how-to-choose-pg-in-bangalore" className="text-sm font-bold text-slate-600 hover:text-brand-red flex items-center justify-between">
                                            How to choose a PG
                                            <ChevronRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        </aside>
                    </article>
                </div>
            </main>

            <Footer />
        </div>
    );
}
