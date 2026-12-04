import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MapPin, Home, ChevronRight, CheckCircle2, Train, Building2 } from 'lucide-react';
import { getPgLocationBySlug } from '@/data/pgLocations';
import { getHydratedLocality } from '@/data/localities';
import { applyQueryNoindex, pageSeoToMetadata } from '@/lib/nextMetadata';
import { build1RkLocalitySEO } from '@/lib/seo';
import { build1RkLocalityFaqs, type BhkLocalityFaqContext } from '@/lib/bhkLocalityFaqs';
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
    params: Promise<{ slug: string }>;
    searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function getPrimaryLandmark(slug: string): string | null {
    const hydrated = getHydratedLocality(slug);
    if (!hydrated) return null;
    if (hydrated.nearbyTechParks.length > 0) return hydrated.nearbyTechParks[0].name;
    const opMetro = hydrated.nearbyMetroStations.find((m) => m.isOperational);
    if (opMetro) return opMetro.name;
    if (hydrated.nearbyHospitals.length > 0) return hydrated.nearbyHospitals[0].name;
    return null;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const loc = getPgLocationBySlug(slug);
    if (!loc) return {};
    const sp = searchParams ? await searchParams : undefined;
    let isBelowThreshold = false;
    let liveCount: number | null = null;
    let liveMinPrice: number | null = null;
    try {
        const { items } = await fetchLocalityRentPropertiesByTypeServer(loc.name, '1RK');
        isBelowThreshold = items.length < MIN_INDEXABLE_1RK_INVENTORY;
        liveCount = items.length;
        if (items.length > 0) {
            const stats = computeRentPlotStatsFromListings(items);
            liveMinPrice = stats.rentMinInr;
        }
    } catch {
        // Fail open to index, follow on API/network errors so temporary outages never deindex active pages.
        isBelowThreshold = false;
    }
    const landmark = getPrimaryLandmark(loc.slug);
    return applyQueryNoindex(
        pageSeoToMetadata({
            ...build1RkLocalitySEO(loc.name, loc.slug, {
                count: liveCount,
                minPrice: liveMinPrice,
                landmark,
            }),
            noindex: isBelowThreshold,
        }),
        sp,
        `/1rk/${loc.slug}`,
    );
}

export const dynamic = 'force-dynamic';

export default async function Page({ params }: PageProps) {
    const { slug } = await params;
    const loc = getPgLocationBySlug(slug);
    if (!loc) notFound();

    const { name, slug: locationSlug } = loc;
    const hydrated = getHydratedLocality(locationSlug);

    let initialProperties: Property[] | undefined = undefined;
    let total: number | undefined = undefined;
    let propertyCounts: Record<string, number> | undefined = undefined;
    try {
        const res = await fetchLocalityRentPropertiesByTypeServer(name, '1RK');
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

    const operationalMetros = (hydrated?.nearbyMetroStations ?? []).filter((m) => m.isOperational);
    const upcomingMetros = (hydrated?.nearbyMetroStations ?? []).filter((m) => !m.isOperational);
    const verifiedTechParks = hydrated?.nearbyTechParks ?? [];
    const verifiedHospitals = hydrated?.nearbyHospitals ?? [];
    const verifiedColleges = hydrated?.nearbyColleges ?? [];

    const faqContext: BhkLocalityFaqContext = {
        techParks: verifiedTechParks.map((tp) => tp.name),
        operationalMetro: operationalMetros.map((m) => `${m.name} (${m.line} Line)`),
        upcomingMetro: upcomingMetros.map((m) => `${m.name} (${m.line} Line)`),
        hospitals: verifiedHospitals.map((h) => h.name),
    };

    const faqs = build1RkLocalityFaqs(name, liveRentRange, faqContext);
    const breadcrumbItems = [
        { name: 'Home', path: '/' },
        { name: '1RK for Rent in Bangalore', path: '/1rk-for-rent' },
        { name: `1 RK in ${name}`, path: `/1rk/${locationSlug}` },
    ];
    const faqSchema = buildFaqPageSchema(faqs);
    const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbItems);
    const itemListSchema = initialProperties?.length
        ? buildPgHubItemListSchema(initialProperties.slice(0, 24), {
              name: `1 RK flats for rent in ${name}, Bangalore`,
              description: `Verified 1 RK flats and studio rooms for rent in ${name}, Bangalore — same URLs as on-page listing cards.`,
          })
        : null;

    // Resolve active sibling & nearby links (no self-links, no links to empty/noindex pages)
    const nearbyCandidates = (hydrated?.nearbyLocalities ?? []).filter((n) => n.slug !== locationSlug);
    const [hasSibling1Bhk, hasSibling2Bhk, activeNearby1Rk] = await Promise.all([
        fetchLocalityRentPropertiesByTypeServer(name, '1BHK')
            .then((r) => r.items.length > 0)
            .catch(() => false),
        fetchLocalityRentPropertiesByTypeServer(name, '2BHK')
            .then((r) => r.items.length > 0)
            .catch(() => false),
        Promise.all(
            nearbyCandidates.map(async (nb) => {
                try {
                    const r = await fetchLocalityRentPropertiesByTypeServer(nb.name, '1RK');
                    return r.items.length >= MIN_INDEXABLE_1RK_INVENTORY ? nb : null;
                } catch {
                    return null;
                }
            }),
        ).then((arr) => arr.filter((x): x is NonNullable<typeof x> => Boolean(x))),
    ]);

    const transitBullet =
        operationalMetros.length > 0
            ? `Operational Namma Metro access via ${operationalMetros
                  .slice(0, 2)
                  .map((m) => `${m.name} (${m.line} Line)`)
                  .join(' and ')}`
            : upcomingMetros.length > 0
              ? `Road and BMTC bus connectivity across Bangalore, with ${upcomingMetros[0].name} (${upcomingMetros[0].line} Line) currently under construction`
              : `Connected via major arterial roads and BMTC bus routes across Bangalore`;

    const techParkBullet =
        verifiedTechParks.length > 0
            ? `Convenient commute to major work hubs including ${verifiedTechParks
                  .slice(0, 3)
                  .map((tp) => tp.name)
                  .join(', ')}`
            : `Accessible to Bangalore's primary commercial corridors and business hubs`;

    const overviewDetail = [
        verifiedTechParks.length > 0
            ? `Professionals working near ${verifiedTechParks
                  .slice(0, 2)
                  .map((tp) => tp.name)
                  .join(' and ')} often choose 1 RK flats in ${name} for shorter commutes and independent living.`
            : null,
        operationalMetros.length > 0
            ? `The area is served by operational Namma Metro connectivity at ${operationalMetros[0].name} (${operationalMetros[0].line} Line).`
            : upcomingMetros.length > 0
              ? `Daily travel is supported by arterial roads and BMTC routes, with ${upcomingMetros[0].name} (${upcomingMetros[0].line} Line) currently under construction.`
              : null,
    ]
        .filter(Boolean)
        .join(' ');

    const pageTitle = `1 RK for Rent in ${name}`;
    const pageSubtitle = `Verified 1 RK flats and studio rooms in ${name}, Bangalore — real photos, transparent rent, zero brokerage.`;

    return (
        <div className="min-h-screen bg-page text-ink font-sans flex flex-col">
            <JsonLd data={faqSchema} id="1rk-locality-faq-ld" />
            <JsonLd data={breadcrumbSchema} id="1rk-locality-breadcrumb-ld" />
            {itemListSchema && <JsonLd data={itemListSchema} id="1rk-locality-itemlist-ld" />}

            <Navbar />

            <main id="main-content" className="flex-grow pt-[52px] md:pt-[56px] pb-16">
                <Properties
                    hideChrome
                    initialCategory="rent"
                    initialTypeFilter="1RK"
                    initialCity={name}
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
                                to="/1rk-for-rent"
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:underline underline-offset-4"
                            >
                                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                                All 1 RK in Bangalore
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
                            1 RK Flats &amp; Studio Rooms for Rent in {name}, Bangalore
                        </h2>
                        <p className="text-slate-700 leading-relaxed">
                            {name} is a popular Bangalore neighbourhood for solo working professionals, interns, and
                            students looking for independent 1 RK flats.{' '}
                            {overviewDetail ? `${overviewDetail} ` : ''}
                            MakeMyStay lists verified 1 RK rentals with real photos, transparent monthly rent, and
                            zero brokerage.
                        </p>
                        {liveRentRange && (
                            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-sm font-medium text-slate-800">
                                1 RK Rent in {name}:{' '}
                                <span className="font-bold text-brand-red">{liveRentRange}</span> / month
                            </div>
                        )}
                    </section>

                    {/* Why rent a 1RK here */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">
                            Why Rent a 1 RK in {name}?
                        </h2>
                        <ul className="space-y-3">
                            {[
                                techParkBullet,
                                transitBullet,
                                verifiedHospitals.length > 0
                                    ? `Access to established healthcare including ${verifiedHospitals
                                          .slice(0, 2)
                                          .map((h) => h.name)
                                          .join(' and ')}`
                                    : `Everyday convenience with supermarkets, clinics, and dining options nearby`,
                                verifiedColleges.length > 0
                                    ? `Practical residential choice near educational institutions such as ${verifiedColleges
                                          .slice(0, 2)
                                          .map((c) => c.name)
                                          .join(' and ')}`
                                    : `Independent single-room layout ideal for solo professionals and students`,
                                `Verified 1 RK flats in ${name} with real photos and zero brokerage`,
                            ].map((point) => (
                                <li key={point} className="flex items-start gap-3 text-slate-700">
                                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" aria-hidden />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Verified Tech Parks, Landmarks & Metro Connectivity */}
                    {(verifiedTechParks.length > 0 ||
                        operationalMetros.length > 0 ||
                        upcomingMetros.length > 0 ||
                        verifiedHospitals.length > 0 ||
                        verifiedColleges.length > 0) && (
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm space-y-6">
                            <h2 className="text-xl font-bold text-slate-900">
                                Nearby Tech Parks, Landmarks &amp; Transit in {name}
                            </h2>

                            {verifiedTechParks.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-brand-red" aria-hidden />
                                        Major Tech Parks &amp; Employment Hubs
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {verifiedTechParks.map((tp) => (
                                            <span
                                                key={tp.slug}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-700"
                                            >
                                                <MapPin className="w-3.5 h-3.5 text-brand-red" aria-hidden />
                                                {tp.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(operationalMetros.length > 0 || upcomingMetros.length > 0) && (
                                <div>
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                                        <Train className="w-4 h-4 text-brand-red" aria-hidden />
                                        Namma Metro Connectivity
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {operationalMetros.map((m) => (
                                            <span
                                                key={m.slug}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm text-emerald-900"
                                            >
                                                {m.name} ({m.line} Line — Operational)
                                            </span>
                                        ))}
                                        {upcomingMetros.map((m) => (
                                            <span
                                                key={m.slug}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm text-amber-900"
                                            >
                                                {m.name} ({m.line} Line — Under Construction)
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(verifiedHospitals.length > 0 || verifiedColleges.length > 0) && (
                                <div>
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
                                        Hospitals &amp; Educational Landmarks
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {verifiedHospitals.map((h) => (
                                            <span
                                                key={h.slug}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-700"
                                            >
                                                {h.name}
                                            </span>
                                        ))}
                                        {verifiedColleges.map((c) => (
                                            <span
                                                key={c.slug}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-700"
                                            >
                                                {c.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>
                    )}

                    {/* Internal links to verified active pages */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">
                            More Rentals in &amp; Around {name}
                        </h2>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/1rk-for-rent"
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                                All 1 RK Flats in Bangalore
                            </Link>
                            <Link
                                to={`/rent/${locationSlug}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                                All Flats for Rent in {name}
                            </Link>
                            {hasSibling1Bhk && (
                                <Link
                                    to={`/1bhk/${locationSlug}`}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                >
                                    1 BHK in {name}
                                </Link>
                            )}
                            {hasSibling2Bhk && (
                                <Link
                                    to={`/2bhk/${locationSlug}`}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                >
                                    2 BHK in {name}
                                </Link>
                            )}
                            <Link
                                to={`/pg/${locationSlug}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                            >
                                PG in {name}
                            </Link>
                            {activeNearby1Rk.map((nb) => (
                                <Link
                                    key={nb.slug}
                                    to={`/1rk/${nb.slug}`}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                >
                                    1 RK in {nb.name}
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* FAQ section */}
                    <FaqSection
                        id="1rk-locality-faq-heading"
                        title={`Frequently Asked — 1 RK for Rent in ${name}`}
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
