import { notFound } from 'next/navigation';
import { ChevronRight, MapPin } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SEOHead } from '@/components/seo/SEOHead';
import { JsonLd } from '@/components/seo/JsonLd';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { FaqSection } from '@/components/seo/FaqSection';
import Properties from '@/views/Properties';
import { Link } from '@/lib/navigation';
import { absoluteUrl, buildPageSEO } from '@/lib/seo';
import { apiAreaName } from '@/lib/locationAliases';
import { getPgLocationBySlug } from '@/data/pgLocations';
import { resolveLocalityProfile } from '@/lib/pgLocalityContent';
import { loadColivingLocality } from '@/lib/server/colivingFacts';
import {
    COLIVING_AREA_SLUGS,
    COLIVING_MIN_LISTINGS,
    colivingPath,
    colivingSeo,
} from '@/lib/coliving';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const range = (r: { min: number; max: number }) => (r.min === r.max ? inr(r.min) : `${inr(r.min)} – ${inr(r.max)}`);

const AMENITY_LABELS: Record<string, string> = {
    'high-speed-wifi': 'WiFi',
    'daily-housekeeping': 'Housekeeping',
    'homely-meals': 'Meals',
    'power-backup': 'Power backup',
    'cctv-surveillance': 'CCTV / security',
    'laundry-service': 'Laundry / washing machine',
    'attached-bathroom': 'Attached bathroom or geyser',
    'air-conditioning': 'AC rooms',
    'biometric-access': 'Biometric entry',
    'self-cooking-kitchen': 'Shared kitchen',
    'two-wheeler-parking': 'Two-wheeler parking',
    'gym-fitness-center': 'Gym',
};

interface ColivingLocationPageProps {
    /** Locality slug (e.g. "marathahalli") or "bangalore" for the city hub. */
    slug: string;
}

export default async function ColivingLocationPage({ slug }: ColivingLocationPageProps) {
    const isCity = slug === 'bangalore';
    const loc = isCity ? null : getPgLocationBySlug(slug);
    if (!isCity && !loc) notFound();
    const name = isCity ? 'Bangalore' : loc!.name;

    const data = await loadColivingLocality(isCity ? 'Bangalore' : apiAreaName(name));
    const count = data?.count ?? 0;
    // Thin pages stay out of the index; an API outage (data === null) never noindexes.
    const noindex = data !== null && count < COLIVING_MIN_LISTINGS;

    const seo = buildPageSEO(colivingSeo(name, slug, data));
    const helmet = { ...seo, canonicalHref: absoluteUrl(colivingPath(slug)) };

    const stats = data?.stats;
    const amenities = stats && count > 0
        ? Object.entries(stats.amenityCounts)
              .filter(([key]) => AMENITY_LABELS[key])
              .map(([key, n]) => ({ label: AMENITY_LABELS[key], pct: Math.round((n / count) * 100) }))
              .filter((a) => a.pct >= 20)
              .sort((a, b) => b.pct - a.pct)
              .slice(0, 8)
        : [];
    const profile = isCity ? null : resolveLocalityProfile(slug);
    const offices = profile?.nearbyOffices?.filter((o) => !/^major tech parks/i.test(o)).slice(0, 5) ?? [];

    const answer = data && count > 0 && data.minPrice != null
        ? `${data.medianPrice != null ? `The typical (median) starting rent for coliving in ${name} is ${inr(data.medianPrice)} a month, across ${count} verified MakeMyStay coliving listings. ` : ''}` +
          `MakeMyStay lists ${count} coliving ${count === 1 ? 'space' : 'spaces'} in ${name}${isCity ? '' : ', Bangalore'}, starting from ${inr(data.minPrice)} a month` +
          `${data.totalPg > count ? ` (out of ${data.totalPg} PGs in the area)` : ''}. ` +
          `Coliving here usually means a furnished room with WiFi, housekeeping and shared common areas, rented by the bed with zero brokerage.`
        : `Coliving spaces in ${name} are furnished PG-style homes with WiFi, housekeeping and shared common areas. New listings are added as they are verified; browse all PGs in ${name} meanwhile.`;

    const faqs = [
        {
            question: `What is the typical coliving rent in ${name}?`,
            answer: data?.medianPrice != null
                ? `${inr(data.medianPrice)} a month is the median starting rent across ${count} verified coliving listings on MakeMyStay${stats?.minPrice != null ? `, with the cheapest from ${inr(stats.minPrice)}` : ''}. Single rooms cost more than shared rooms; see the price-by-room-type table above.`
                : `Rents depend on room type and meals. Each listing shows its current starting rent and the date it was last verified.`,
        },
        {
            question: `What is the difference between coliving and a PG in ${name}?`,
            answer: `Both rent you a furnished bed or room with bills included. Coliving spaces are usually run by a professional operator with app-based payments, housekeeping and common lounges, while a classic PG is often owner-run with set meal times. On MakeMyStay both are verified the same way and show real photos.`,
        },
        {
            question: `Is food included in coliving in ${name}?`,
            answer: amenities.some((a) => a.label === 'Meals')
                ? `${amenities.find((a) => a.label === 'Meals')!.pct}% of coliving listings in ${name} on MakeMyStay include meals. Others have a shared kitchen; check the amenities on each listing.`
                : `It varies by property. Check the amenities on each listing for meals or a shared kitchen.`,
        },
        {
            question: `How much deposit do coliving spaces in ${name} ask for?`,
            answer: `Deposits are set by each operator and shown on the listing. Ask for the deposit, notice period and any lock-in in writing before paying a token.`,
        },
    ];

    const faqLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    };
    const breadcrumbs = [
        { name: 'Home', path: '/' },
        { name: 'PG', path: '/pg' },
        ...(isCity ? [] : [{ name: `PG in ${name}`, path: `/pg/${slug}` }]),
        { name: `Coliving in ${name}` },
    ];
    const otherAreas = [...COLIVING_AREA_SLUGS]
        .filter((s) => s !== slug)
        .map((s) => ({ slug: s, name: getPgLocationBySlug(s)?.name ?? s }));

    return (
        <div className="min-h-screen bg-page text-ink font-sans flex flex-col">
            <SEOHead {...helmet} noindex={noindex} />
            <JsonLd data={faqLd} id="coliving-faq-ld" />
            <Navbar />
            <main id="main-content" className="flex-grow pt-[52px] md:pt-[56px] pb-16">
                <Properties
                    hideChrome
                    initialCategory="pg"
                    initialCity={isCity ? 'Bangalore' : name}
                    forcedColivingOnly
                    pageTitle={`Coliving in ${name}`}
                    pageSubtitle={`Verified coliving spaces in ${name} — real photos, WiFi, housekeeping & zero brokerage.`}
                    // Seed with the same first page the client would fetch (all PGs, newest first) so
                    // infinite scroll stays in step; forcedColivingOnly filters it to coliving.
                    initialProperties={data?.allItems.slice(0, 24) ?? []}
                    initialTotalCount={data?.totalPg}
                    intro={
                        <QuickAnswer locationName={name} updatedOn={data?.updatedIso}>
                            {answer}
                        </QuickAnswer>
                    }
                    hero={{
                        breadcrumbs,
                        title: `Coliving in ${name}`,
                        subtitle: `Verified coliving spaces in ${name} — real photos, WiFi, housekeeping & zero brokerage.`,
                        extra: (
                            <Link
                                to={isCity ? '/pg/bangalore' : `/pg/${slug}`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:underline underline-offset-4"
                            >
                                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                                All PGs in {name}
                                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                            </Link>
                        ),
                    }}
                />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 space-y-10">
                    {stats && (stats.single || stats.double || stats.triple) && (
                        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-900">Coliving rent in {name} by room type</h2>
                            <p className="mt-1 text-sm text-slate-500">Monthly rent across live MakeMyStay coliving listings.</p>
                            <table className="mt-4 w-full text-sm">
                                <tbody>
                                    {stats.single && (
                                        <tr className="border-t border-slate-100"><td className="py-2 font-medium">Single room</td><td className="py-2 text-right">{range(stats.single)}</td></tr>
                                    )}
                                    {stats.double && (
                                        <tr className="border-t border-slate-100"><td className="py-2 font-medium">Double sharing</td><td className="py-2 text-right">{range(stats.double)}</td></tr>
                                    )}
                                    {stats.triple && (
                                        <tr className="border-t border-slate-100"><td className="py-2 font-medium">Triple sharing</td><td className="py-2 text-right">{range(stats.triple)}</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </section>
                    )}

                    {amenities.length > 0 && (
                        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-900">What coliving in {name} usually includes</h2>
                            <p className="mt-1 text-sm text-slate-500">Share of the {count} coliving listings that offer each amenity.</p>
                            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                {amenities.map((a) => (
                                    <li key={a.label} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                                        <span>{a.label}</span>
                                        <span className="font-semibold">{a.pct}%</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {offices.length > 0 && (
                        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-900">Offices near coliving in {name}</h2>
                            <ul className="mt-3 list-disc pl-5 text-sm text-slate-700 space-y-1">
                                {offices.map((o) => (
                                    <li key={o}>{o}</li>
                                ))}
                            </ul>
                        </section>
                    )}

                    <FaqSection
                        id="coliving-faq-heading"
                        title={`Frequently asked — coliving in ${name}`}
                        items={faqs}
                        collapsible
                        titleAdornment={<MapPin className="h-5 w-5 text-brand-red shrink-0" aria-hidden />}
                    />

                    <nav aria-label="More coliving and PG pages" className="rounded-2xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900">More in {name}</h2>
                        <div className="mt-3 flex flex-wrap gap-2 text-sm">
                            {!isCity && (
                                <>
                                    <Link to={`/pg/${slug}`} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold hover:text-brand-red">All PGs in {name}</Link>
                                    <Link to={`/pg-for-girls-in-${slug}`} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold hover:text-brand-red">Girls / ladies PG in {name}</Link>
                                    <Link to={`/pg-for-boys-in-${slug}`} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold hover:text-brand-red">Boys / gents PG in {name}</Link>
                                </>
                            )}
                            {!isCity && (
                                <Link to={colivingPath('bangalore')} className="rounded-full border border-slate-200 px-3 py-1.5 font-semibold hover:text-brand-red">Coliving in Bangalore</Link>
                            )}
                        </div>
                        <h3 className="mt-5 text-sm font-semibold text-slate-500">Coliving in other areas</h3>
                        <div className="mt-2 flex flex-wrap gap-2 text-sm">
                            {otherAreas.map((a) => (
                                <Link key={a.slug} to={colivingPath(a.slug)} className="rounded-full border border-slate-200 px-3 py-1.5 hover:text-brand-red">
                                    Coliving in {a.name}
                                </Link>
                            ))}
                        </div>
                    </nav>
                </div>
            </main>
            <Footer />
        </div>
    );
}
