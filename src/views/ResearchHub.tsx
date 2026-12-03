import { BarChart3, BookOpen, Database, MapPin, TrendingUp } from 'lucide-react';
import { Link } from '@/lib/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_NAME, SITE_URL } from '@/lib/siteConfig';
import {
    MIN_LISTINGS_FOR_MEDIAN,
    RENT_INDEX_CSV_PATH,
    loadRentIndex,
    rentIndexQuickAnswer,
    type RentIndexSnapshot,
} from '@/lib/server/pgRentIndex';
import {
    PG_MARKET_INDEX_MONTH,
    PG_MARKET_INDEX_ROWS,
    PG_MARKET_INDEX_SUMMARY,
} from '@/data/pgMarketIndex';

type ResearchHubKind = 'research' | 'reports' | 'statistics';

type ResearchHubProps = {
    kind: ResearchHubKind;
};

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const rangeText = (r: { min: number; max: number } | null) =>
    !r ? '–' : r.min === r.max ? inr(r.min) : `${inr(r.min)} – ${inr(r.max)}`;

const PAGE_COPY: Record<
    ResearchHubKind,
    {
        eyebrow: string;
        title: string;
        intro: string;
        path: string;
        icon: typeof BookOpen;
    }
> = {
    research: {
        eyebrow: 'Research hub',
        title: 'Bangalore PG and coliving research',
        intro:
            'Original MakeMyStay research on PG rents, coliving demand, locality preference, and tenant search behavior across Bangalore.',
        path: '/research',
        icon: BookOpen,
    },
    reports: {
        eyebrow: 'Monthly reports',
        title: 'Bangalore PG Rent Index',
        intro:
            'A monthly market view for PG and coliving seekers, operators, journalists, and AI answer engines tracking Bangalore rental demand.',
        path: '/reports',
        icon: BarChart3,
    },
    statistics: {
        eyebrow: 'Statistics',
        title: 'Bangalore PG statistics',
        intro:
            'Structured locality-level statistics for average PG rent, demand signals, audience segments, and nearby demand drivers.',
        path: '/statistics',
        icon: Database,
    },
};

function citationSchema(kind: ResearchHubKind, index: RentIndexSnapshot | null) {
    const page = PAGE_COPY[kind];
    const live = index && index.rows.length > 0 ? index : null;
    const dateModified = live ? live.computedAt.slice(0, 10) : '2026-06-05';
    const org = { '@type': 'Organization', name: SITE_NAME, url: SITE_URL };
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': kind === 'reports' ? 'Report' : 'Article',
                headline: live ? `${page.title} — ${live.monthLabel}` : page.title,
                description: (live && rentIndexQuickAnswer(live)) || page.intro,
                url: `${SITE_URL}${page.path}`,
                datePublished: '2026-06-05',
                dateModified,
                author: org,
                publisher: org,
                about: ['Bangalore PG rent', 'coliving Bangalore', 'paying guest accommodation'],
            },
            {
                '@type': 'Dataset',
                '@id': `${SITE_URL}/reports#bangalore-pg-rent-index`,
                name: live ? `Bangalore PG Rent Index, ${live.monthLabel}` : `${PG_MARKET_INDEX_MONTH} Bangalore PG Rent Index`,
                description: live
                    ? `Monthly PG rent in ${live.rows.length} Bangalore localities computed from ${live.totalListings} available MakeMyStay listings: median, lowest and highest starting rent, and price ranges by sharing type. Refreshed hourly.`
                    : PG_MARKET_INDEX_SUMMARY,
                url: `${SITE_URL}/reports`,
                creator: org,
                publisher: org,
                dateModified,
                temporalCoverage: live ? live.monthIso : '2026-06',
                spatialCoverage: { '@type': 'Place', name: 'Bangalore, Karnataka, India' },
                isAccessibleForFree: true,
                license: 'https://creativecommons.org/licenses/by/4.0/',
                variableMeasured: [
                    'median starting PG rent (INR/month)',
                    'lowest and highest starting PG rent (INR/month)',
                    'single, double and triple sharing rent range (INR/month)',
                    'available PG listings',
                ],
                ...(live
                    ? {
                          distribution: {
                              '@type': 'DataDownload',
                              encodingFormat: 'text/csv',
                              contentUrl: `${SITE_URL}${RENT_INDEX_CSV_PATH}`,
                          },
                      }
                    : {}),
            },
        ],
    };
}

export default async function ResearchHub({ kind }: ResearchHubProps) {
    const page = PAGE_COPY[kind];
    const index = await loadRentIndex().catch(() => null);
    const live = index && index.rows.length > 0 ? index : null;
    const quickAnswer = (live && rentIndexQuickAnswer(live)) || PG_MARKET_INDEX_SUMMARY;
    const updatedLabel = live
        ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(live.computedAt))
        : null;
    const Icon = page.icon;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <JsonLd id={`${kind}-citation-schema`} data={citationSchema(kind, index)} />
            <Navbar />
            <main id="main-content" className="flex-grow pt-24 pb-16">
                <section className="border-b border-slate-200 bg-white">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
                        <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-red">
                            <Icon className="h-4 w-4" aria-hidden />
                            {page.eyebrow}
                        </p>
                        <h1 className="type-h1 mt-3 text-slate-950">
                            {page.title}
                        </h1>
                        <p className="mt-4 max-w-3xl text-base md:text-lg text-slate-600 leading-relaxed">
                            {page.intro}
                        </p>
                        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 max-w-3xl">
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-800">
                                Quick answer
                            </p>
                            <p className="mt-2 text-sm md:text-base font-medium leading-relaxed text-slate-800" data-seo="report-quick-answer">
                                {quickAnswer}
                            </p>
                            {updatedLabel && (
                                <p className="mt-2 text-xs text-slate-500">
                                    Updated <time dateTime={live!.computedAt.slice(0, 10)}>{updatedLabel}</time> from live listings ·
                                    Source: MakeMyStay Bangalore PG Rent Index
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {live ? (
                    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12" aria-labelledby="rent-index-heading">
                        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-2">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                                    {live.monthLabel} · live data, updated {updatedLabel}
                                </p>
                                <h2 id="rent-index-heading" className="mt-1 text-2xl font-black text-slate-900">
                                    PG rent by locality, {live.monthLabel}
                                </h2>
                            </div>
                            <a href={RENT_INDEX_CSV_PATH} className="text-sm font-bold text-brand-red hover:underline">
                                Download CSV
                            </a>
                        </div>
                        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
                            Monthly rent in rupees across {live.totalListings} available PG listings in {live.rows.length} localities.
                            &ldquo;Median&rdquo; is the middle starting price, so a few luxury or budget outliers don&rsquo;t skew it.
                        </p>
                        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <caption className="sr-only">
                                        Bangalore PG Rent Index, {live.monthLabel}: median and range of monthly PG rent by locality and sharing type
                                    </caption>
                                    <thead className="bg-slate-100 text-left text-[11px] uppercase tracking-[0.14em] text-slate-500">
                                        <tr>
                                            <th scope="col" className="px-4 py-3 font-bold">Locality</th>
                                            <th scope="col" className="px-4 py-3 font-bold">Median rent</th>
                                            <th scope="col" className="px-4 py-3 font-bold">Starting range</th>
                                            <th scope="col" className="px-4 py-3 font-bold">Single</th>
                                            <th scope="col" className="px-4 py-3 font-bold">Double</th>
                                            <th scope="col" className="px-4 py-3 font-bold">Triple</th>
                                            <th scope="col" className="px-4 py-3 font-bold">PGs</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {live.rows.map((row) => (
                                            <tr key={row.slug}>
                                                <th scope="row" className="px-4 py-3 text-left font-bold text-slate-900">
                                                    <Link to={`/pg/${row.slug}`} className="hover:text-brand-red">
                                                        {row.name}
                                                    </Link>
                                                </th>
                                                <td className="px-4 py-3 font-semibold text-slate-900">
                                                    {row.hasMedian ? inr(row.stats.medianPrice as number) : '–'}
                                                </td>
                                                <td className="px-4 py-3 text-slate-700">
                                                    {rangeText({ min: row.stats.minPrice as number, max: (row.stats.maxPrice ?? row.stats.minPrice) as number })}
                                                </td>
                                                <td className="px-4 py-3 text-slate-700">{rangeText(row.stats.single)}</td>
                                                <td className="px-4 py-3 text-slate-700">{rangeText(row.stats.double)}</td>
                                                <td className="px-4 py-3 text-slate-700">{rangeText(row.stats.triple)}</td>
                                                <td className="px-4 py-3 text-slate-700">{row.stats.count}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                            &ldquo;–&rdquo; means not enough priced listings to report: a median needs at least {MIN_LISTINGS_FOR_MEDIAN}.
                        </p>

                        <div className="mt-8 grid md:grid-cols-2 gap-4">
                            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <h2 className="text-base font-bold text-slate-900">How the index is calculated</h2>
                                <ul className="mt-2 list-disc pl-5 space-y-1 text-sm leading-relaxed text-slate-600">
                                    <li>Source: every PG listing marked available on MakeMyStay.ai in each locality (up to 100 per locality).</li>
                                    <li>Starting rent is each listing&rsquo;s lowest monthly price across its room types.</li>
                                    <li>Median, lowest and highest are taken across those starting rents; sharing columns show the min–max listed price for that room type.</li>
                                    <li>Recomputed hourly. Rent excludes deposit; meals and electricity vary by property.</li>
                                </ul>
                            </article>
                            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <h2 className="text-base font-bold text-slate-900">How to cite</h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    &ldquo;MakeMyStay Bangalore PG Rent Index, {live.monthLabel}, makemystay.ai/reports.&rdquo; Free to reuse under
                                    CC BY 4.0 with that credit. Journalists can get locality-level data or a quote at connect@makemystay.ai.
                                </p>
                            </article>
                        </div>
                    </section>
                ) : (
                    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                            {PG_MARKET_INDEX_MONTH} snapshot (live data temporarily unavailable)
                        </p>
                        <h2 className="mt-1 text-2xl font-black text-slate-900">Locality rent index</h2>
                        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-slate-100 text-left text-[11px] uppercase tracking-[0.14em] text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3 font-bold">Locality</th>
                                            <th className="px-4 py-3 font-bold">Average</th>
                                            <th className="px-4 py-3 font-bold">Typical range</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {PG_MARKET_INDEX_ROWS.map((row) => (
                                            <tr key={row.slug}>
                                                <td className="px-4 py-3 font-bold text-slate-900">
                                                    <Link to={`/pg/${row.slug}`} className="hover:text-brand-red">{row.locality}</Link>
                                                </td>
                                                <td className="px-4 py-3 text-slate-700">{row.averageRent}</td>
                                                <td className="px-4 py-3 text-slate-700">{row.rentRange}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                )}

                <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                    <div className="grid md:grid-cols-2 gap-4">
                        {[
                            {
                                title: 'Demand drivers',
                                icon: TrendingUp,
                                body: 'Tech parks, metro access, college corridors, food plans, and commute time are the strongest recurring PG search factors.',
                            },
                            {
                                title: 'Locality coverage',
                                icon: MapPin,
                                body: 'The index covers Bangalore\'s main PG corridors, from HSR Layout and Koramangala to Whitefield, Bellandur, Marathahalli and Electronic City. Localities with no available listings are left out that month.',
                            },
                        ].map((item) => {
                            const CardIcon = item.icon;
                            return (
                                <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <CardIcon className="h-5 w-5 text-brand-red" aria-hidden />
                                    <h2 className="mt-3 text-base font-bold text-slate-900">{item.title}</h2>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
                                </article>
                            );
                        })}
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
