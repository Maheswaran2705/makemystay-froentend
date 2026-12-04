import type { Metadata } from 'next';
import { MapPin, Home, ChevronRight, CheckCircle2 } from 'lucide-react';
import { PG_LOCATIONS } from '@/data/pgLocations';
import { applyQueryNoindex, pageSeoToMetadata } from '@/lib/nextMetadata';
import { build1RkSEO } from '@/lib/seo';
import { build1RkBangaloreFaqs } from '@/lib/bhkLocalityFaqs';
import { buildFaqPageSchema, buildBreadcrumbSchema, buildPgHubItemListSchema } from '@/lib/schema';
import { computeRentPlotStatsFromListings, formatInrRange } from '@/lib/listingInventoryStats';
import {
    fetchLocalityRentPropertiesByTypeServer,
    MIN_INDEXABLE_1RK_INVENTORY,
} from '@/lib/server/fetchPropertiesServer';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqSection } from '@/components/seo/FaqSection';
import { Link } from '@/lib/navigation';
import type { Property } from '@/types/api';
import Properties from '@/views/Properties';

type PageProps = {
    searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
    const sp = searchParams ? await searchParams : undefined;
    let liveCount: number | null = null;
    let liveMinPrice: number | null = null;
    try {
        const { items } = await fetchLocalityRentPropertiesByTypeServer('bangalore', '1RK');
        liveCount = items.length;
        if (items.length > 0) {
            const stats = computeRentPlotStatsFromListings(items);
            liveMinPrice = stats.rentMinInr;
        }
    } catch {
        // Fallback to clean non-numeric metadata on API/network error
    }
    return applyQueryNoindex(
        pageSeoToMetadata(
            build1RkSEO({
                count: liveCount,
                minPrice: liveMinPrice,
            }),
        ),
        sp,
        '/1rk-for-rent',
    );
}

export const dynamic = 'force-dynamic';

interface LocalityBreakdownItem {
    name: string;
    slug: string | null;
    count: number;
    isIndexable1Rk: boolean;
}

function buildLocalityBreakdown(properties: Property[]): LocalityBreakdownItem[] {
    const locByLowerName = new Map(PG_LOCATIONS.map((l) => [l.name.toLowerCase(), l]));
    const locByLowerSlug = new Map(PG_LOCATIONS.map((l) => [l.slug.toLowerCase(), l]));
    const counts = new Map<string, LocalityBreakdownItem>();

    for (const p of properties) {
        const raw = (p.location || p.city || '').trim();
        if (!raw) continue;
        const lower = raw.toLowerCase();
        const slugCandidate = lower.replace(/\s+/g, '-');
        const matched =
            locByLowerName.get(lower) ??
            locByLowerSlug.get(slugCandidate) ??
            PG_LOCATIONS.find((l) => lower.includes(l.name.toLowerCase()));

        const key = matched ? matched.slug : lower;
        const existing = counts.get(key);
        if (existing) {
            existing.count += 1;
            existing.isIndexable1Rk = Boolean(existing.slug) && existing.count >= MIN_INDEXABLE_1RK_INVENTORY;
        } else {
            const slug = matched ? matched.slug : null;
            counts.set(key, {
                name: matched ? matched.name : raw,
                slug,
                count: 1,
                isIndexable1Rk: Boolean(slug) && 1 >= MIN_INDEXABLE_1RK_INVENTORY,
            });
        }
    }

    return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export default async function Page() {
    let initialProperties: Property[] | undefined = undefined;
    let total: number | undefined = undefined;
    let propertyCounts: Record<string, number> | undefined = undefined;
    try {
        const res = await fetchLocalityRentPropertiesByTypeServer('bangalore', '1RK');
        initialProperties = res.items;
        total = res.total;
        propertyCounts = res.propertyCounts;
    } catch {
        // Client-side fallback
    }

    const rentStats = initialProperties?.length
        ? computeRentPlotStatsFromListings(initialProperties)
        : null;
    const liveRentRange =
        rentStats && rentStats.rentMinInr != null && rentStats.rentMaxInr != null
            ? formatInrRange(rentStats.rentMinInr, rentStats.rentMaxInr)
            : undefined;

    const localityBreakdown = initialProperties?.length ? buildLocalityBreakdown(initialProperties) : [];
    const indexable1RkLocalities = localityBreakdown.filter((item) => item.isIndexable1Rk && item.slug);
    const activeLocalityNames = localityBreakdown.map((item) => item.name);

    const faqs = build1RkBangaloreFaqs(liveRentRange, activeLocalityNames);
    const breadcrumbItems = [
        { name: 'Home', path: '/' },
        { name: 'Flats for Rent', path: '/rent/bangalore' },
        { name: '1RK for Rent in Bangalore', path: '/1rk-for-rent' },
    ];
    const faqSchema = buildFaqPageSchema(faqs);
    const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbItems);
    const itemListSchema = initialProperties?.length
        ? buildPgHubItemListSchema(initialProperties.slice(0, 24), {
              name: '1 RK flats for rent in Bangalore',
              description:
                  'Verified 1 RK flats and studio rooms for rent in Bangalore — same URLs as on-page listing cards.',
          })
        : null;

    const pageTitle = '1RK for Rent in Bangalore';
    const pageSubtitle =
        'Verified 1RK flats and studio rooms for rent across Bangalore — real photos, transparent rent, zero brokerage.';

    return (
        <div className="min-h-screen bg-page text-ink font-sans flex flex-col">
            <JsonLd data={faqSchema} id="1rk-bangalore-faq-ld" />
            <JsonLd data={breadcrumbSchema} id="1rk-bangalore-breadcrumb-ld" />
            {itemListSchema && <JsonLd data={itemListSchema} id="1rk-bangalore-itemlist-ld" />}

            <Navbar />

            <main id="main-content" className="flex-grow pt-[52px] md:pt-[56px] pb-16">
                <Properties
                    hideChrome
                    key="1rk-for-rent"
                    initialCategory="rent"
                    initialTypeFilter="1RK"
                    initialCity="Bangalore"
                    pageTitle={pageTitle}
                    pageSubtitle={pageSubtitle}
                    initialProperties={initialProperties}
                    initialTotalCount={total}
                    initialPropertyCounts={propertyCounts}
                    hero={{
                        breadcrumbs: breadcrumbItems,
                        title: pageTitle,
                        subtitle: pageSubtitle,
                        extra: (
                            <Link
                                to="/rent/bangalore"
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:underline underline-offset-4"
                            >
                                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                                All Flats in Bangalore
                                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                            </Link>
                        ),
                    }}
                />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 space-y-10">
                    {/* Overview */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-brand-red shrink-0" aria-hidden />
                            1 RK Flats &amp; Studio Rooms for Rent in Bangalore
                        </h2>
                        <p className="text-slate-700 leading-relaxed">
                            A 1 RK (1 Room Kitchen) flat in Bangalore offers an independent private room, compact
                            kitchen space, and attached bathroom — a practical alternative to shared PGs for solo
                            working professionals, interns, and students. MakeMyStay lists verified 1 RK flats across
                            Bangalore with real photos, transparent monthly rent, and zero brokerage.
                        </p>
                        {liveRentRange && (
                            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-sm font-medium text-slate-800">
                                1 RK Rent in Bangalore:{' '}
                                <span className="font-bold text-brand-red">{liveRentRange}</span> / month
                            </div>
                        )}
                    </section>

                    {/* Live Locality Breakdown */}
                    {localityBreakdown.length > 0 && (
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-900 mb-2">
                                Where 1 RK Flats Are Available in Bangalore
                            </h2>
                            <p className="text-sm text-slate-600 mb-5">
                                Live breakdown of verified available 1 RK listings by locality across Bangalore.
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {localityBreakdown.map((item) => {
                                    const countLabel = `${item.count} ${item.count === 1 ? '1 RK flat' : '1 RK flats'}`;
                                    if (item.isIndexable1Rk && item.slug) {
                                        return (
                                            <Link
                                                key={item.slug}
                                                to={`/1rk/${item.slug}`}
                                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 hover:border-brand-red hover:bg-white transition-colors"
                                            >
                                                <span className="flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-brand-red shrink-0" aria-hidden />
                                                    1 RK in {item.name}
                                                </span>
                                                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-brand-red">
                                                    {countLabel}
                                                </span>
                                            </Link>
                                        );
                                    }
                                    if (item.slug) {
                                        return (
                                            <Link
                                                key={item.slug}
                                                to={`/rent/${item.slug}`}
                                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                            >
                                                <span className="flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden />
                                                    {item.name}
                                                </span>
                                                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                                    {countLabel}
                                                </span>
                                            </Link>
                                        );
                                    }
                                    return (
                                        <div
                                            key={item.name}
                                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
                                        >
                                            <span className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden />
                                                {item.name}
                                            </span>
                                            <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                                {countLabel}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* Why choose a 1RK */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">
                            Why Rent a 1 RK Flat in Bangalore?
                        </h2>
                        <ul className="space-y-3">
                            {[
                                'Lower monthly rent than a 1 BHK while keeping an independent private room and kitchen',
                                'No PG curfews, visitor restrictions, or shared-room compromises',
                                'Ideal for solo working professionals, interns, and students near IT hubs',
                                'Every MakeMyStay 1 RK listing is verified with real photos and zero brokerage',
                            ].map((point) => (
                                <li key={point} className="flex items-start gap-3 text-slate-700">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" aria-hidden />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Internal links to related rental hubs & indexable 1RK localities */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">
                            Explore More Rentals in Bangalore
                        </h2>
                        <div className="flex flex-wrap gap-3">
                            {indexable1RkLocalities.map((item) => (
                                <Link
                                    key={item.slug!}
                                    to={`/1rk/${item.slug!}`}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                >
                                    1 RK in {item.name}
                                </Link>
                            ))}
                            <Link
                                to="/rent/bangalore"
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                                All Flats for Rent in Bangalore
                            </Link>
                            <Link
                                to="/1bhk"
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                                1 BHK for Rent in Bangalore
                            </Link>
                            <Link
                                to="/2bhk"
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                                2 BHK for Rent in Bangalore
                            </Link>
                            <Link
                                to="/pg/bangalore"
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                                PGs in Bangalore
                            </Link>
                        </div>
                    </section>

                    {/* FAQ section */}
                    <FaqSection
                        id="1rk-bangalore-faq-heading"
                        title="Frequently Asked — 1 RK for Rent in Bangalore"
                        items={faqs}
                        collapsible
                        titleAdornment={<MapPin className="h-5 w-5 text-brand-red shrink-0" aria-hidden />}
                    />
                </div>
            </main>

            <Footer />
        </div>
    );
}
