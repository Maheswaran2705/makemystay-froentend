'use client';

import { useLayoutEffect, Suspense } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from '@/lib/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SEOHead } from '@/components/seo/SEOHead';
import { JsonLd } from '@/components/seo/JsonLd';
import { BreadcrumbNav } from '@/components/seo/BreadcrumbNav';
import { buildPageSEO, pgFeatureLandingSeo, pgFeaturePathToKind } from '@/lib/seo';
import { buildPgLocationCombinedGraph } from '@/lib/schema';
import Properties from '@/views/Properties';
import type { Property } from '@/types/api';
import { LiveDataAnswer } from '@/components/seo/LiveDataAnswer';
import type { LiveAnswer } from '@/lib/server/pgMarketFacts';

function featureFaqs(kind: 'wifi' | 'food' | 'ac' | 'girls' | 'boys' | 'single') {
    if (kind === 'wifi') {
        return [
            { question: 'Do PGs in Bangalore include WiFi?', answer: 'Most professional PGs advertise high-speed WiFi. Confirm fair-usage limits and backup during power cuts on the listing or during your visit.' },
            { question: 'Is WiFi speed enough for WFH?', answer: 'Ask for typical Mbps and whether each room has LAN or only shared WiFi. Premium PGs near IT corridors often cater to WFH tenants.' },
        ];
    }
    if (kind === 'food') {
        return [
            { question: 'Is food included in PG rent in Bangalore?', answer: 'Many PGs bundle 2–3 meals; others offer kitchen access or optional meal plans. Confirm veg/non-veg and timing before you pay a deposit.' },
            { question: 'Can I get only breakfast or only dinner?', answer: 'Operators vary — some offer flexible meal coupons or add-ons. Check the listing details or ask on enquiry.' },
        ];
    }
    if (kind === 'ac') {
        return [
            { question: 'Are AC rooms available in Bangalore PGs?', answer: 'Yes — many listings offer AC rooms, often at a premium versus non-AC. Verify inverter backup and maintenance inclusions.' },
        ];
    }
    if (kind === 'girls') {
        return [
            { question: 'Is safety guaranteed in girls PGs in Bangalore?', answer: 'Most girls PGs feature 24/7 security, CCTV, and restricted entry. Verify the presence of a live-in warden and emergency protocols.' },
            { question: 'Are there specific rules in ladies PGs?', answer: 'Common rules include visitor restrictions and gate timings. Review these on the property listing or during your enquiry.' },
        ];
    }
    if (kind === 'boys') {
        return [
            { question: 'What facilities are standard in boys PGs?', answer: 'WiFi, housekeeping, and meal plans are standard. Shared lounges and bike parking are also common in major Bangalore tech clusters.' },
        ];
    }
    return [
        { question: 'What is the benefit of a single room PG?', answer: 'Single rooms offer zero roommate interference, private study/work space, and total privacy within a managed coliving setup.' },
    ];
}

function featureIntro(kind: 'wifi' | 'food' | 'ac' | 'girls' | 'boys' | 'single'): { h1: string; lead: string; body: string } {
    const titles = {
        wifi: 'PG with WiFi in Bangalore',
        food: 'PG with food in Bangalore',
        ac: 'PG with AC in Bangalore',
        girls: 'Girls PG in Bangalore',
        boys: 'Boys PG in Bangalore',
        single: 'Single Room PG in Bangalore',
    };
    const leads = {
        wifi: 'High-speed internet is a must for students and professionals. Browse verified PG listings across Bangalore and filter for connectivity-friendly stays.',
        food: 'Meal-inclusive PGs save daily cooking time. Explore verified stays with food plans — veg and non-veg options vary by operator.',
        ac: 'Beat Bangalore summers with air-conditioned rooms. Compare verified PGs that mention AC in amenities or features.',
        girls: 'Find safe, secured, and comfortable female-only PG accommodations. Verified listings with CCTV and 24/7 security across Bangalore.',
        boys: 'Explore managed male-only PG and coliving stays. High-speed WiFi, optional meals, and flexible terms for early-career professionals.',
        single: 'Enjoy total privacy with single occupancy PG rooms. No more roommate stress — browse premium private rooms in Bangalore.',
    };
    const bodies = {
        wifi: 'Look beyond the word “WiFi” — ask about fair-usage policies, router placement, and whether meetings are workable during peak hours.',
        food: 'Food quality and timing matter as much as rent. Check whether meals are thali-style or buffet and if late-night access exists.',
        ac: 'AC rooms often command higher rent and may have separate electricity metering. Ask about inverter backup for AC during outages.',
        girls: 'Ladies PGs in areas like BTM, HSR, and Whitefield offer proximity to workplaces and safe transport links. Check for laundry and warden support.',
        boys: 'Male coliving spaces prioritize convenience and community. Most listings include cleaning and maintenance in the headline rent.',
        single: 'Single room PGs are the most requested category in 2026. They are ideal for WFH professionals and students needing focus.',
    };
    return { h1: titles[kind], lead: leads[kind], body: bodies[kind] };
}

function PgFeatureUrlSync({ kind }: { kind: 'wifi' | 'food' | 'ac' | 'girls' | 'boys' | 'single' }) {
    const [, setSearchParams] = useSearchParams();

    useLayoutEffect(() => {
        const params: Record<string, string> = { cat: 'pg', city: 'Bangalore' };
        if (kind === 'wifi') params.wifi = 'true';
        if (kind === 'food') params.food = 'true';
        if (kind === 'ac') params.ac = 'true';
        if (kind === 'girls') params.gender = 'female';
        if (kind === 'boys') params.gender = 'male';
        if (kind === 'single') params.beds = '1';
        setSearchParams(params, { replace: true });
    }, [kind, setSearchParams]);

    return null;
}

/** Default export is used directly as a route by /pg-with-wifi, /pg-with-ac, etc. (no props). */
export default function PgFeatureLandingPage() {
    return <PgFeatureLandingView />;
}

/** Same page with an optional server-computed live answer (used by /pg-with-food). */
export function PgFeatureLandingView({
    liveAnswer,
    areaLinks,
    initialProperties,
}: {
    liveAnswer?: LiveAnswer | null;
    /** Areas with matching PGs (girls/boys pages), linked to /pg-for-{girls|boys}-in-{area}. */
    areaLinks?: { slug: string; name: string; count: number }[];
    /** Server-fetched listings so the grid is in the HTML before JavaScript runs. */
    initialProperties?: Property[];
}) {
    const { pathname } = useLocation();
    const kind = pgFeaturePathToKind(pathname);

    if (!kind) {
        return <Navigate to="/pg" replace />;
    }

    const seo = pgFeatureLandingSeo(kind);
    const helmet = buildPageSEO(seo);
    const copy = featureIntro(kind);
    // Live answer (computed on the server) leads the FAQ so page text and FAQPage schema match.
    const faqs = liveAnswer ? [liveAnswer.faq, ...featureFaqs(kind)] : featureFaqs(kind);
    const paths = { 
        wifi: '/pg-with-wifi', 
        food: '/pg-with-food', 
        ac: '/pg-with-ac',
        girls: '/pg-for-girls',
        boys: '/pg-for-boys',
        single: '/pg-single-room'
    };
    const crumbPath = paths[kind];
    const combinedLd = buildPgLocationCombinedGraph(faqs, [
        { name: 'Home', path: '/' },
        { name: 'PG', path: '/pg' },
        { name: copy.h1, path: crumbPath },
    ], 'Bangalore');

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
            <Suspense fallback={null}>
                <PgFeatureUrlSync kind={kind} />
            </Suspense>
            <SEOHead {...helmet} />
            <JsonLd data={combinedLd} id={`pg-feature-${kind}-json`} />

            <Navbar />

            <main id="main-content" className="flex-grow pt-28 pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <header className="max-w-3xl">
                        <BreadcrumbNav
                            items={[
                                { name: 'Home', path: '/' },
                                { name: 'PG', path: '/pg' },
                                { name: copy.h1 },
                            ]}
                        />
                        <h1 className="type-h1 mt-4 text-slate-900">{copy.h1}</h1>
                        {liveAnswer && (
                            <div className="mt-5">
                                <LiveDataAnswer data={liveAnswer} caption={`${copy.h1}: listings and median monthly rent`} />
                            </div>
                        )}
                        <p className="mt-5 text-lg text-slate-600 leading-relaxed">{copy.lead}</p>
                        <p className="mt-4 text-slate-700 leading-relaxed">{copy.body}</p>
                        {areaLinks && areaLinks.length > 0 && (kind === 'girls' || kind === 'boys') && (
                            <nav aria-label={`${copy.h1} by area`} className="mt-6">
                                <h2 className="text-base font-bold text-slate-900">{kind === 'girls' ? 'Girls' : 'Boys'} PG by area</h2>
                                <ul className="mt-3 flex flex-wrap gap-2">
                                    {areaLinks.map((a) => (
                                        <li key={a.slug}>
                                            <Link
                                                to={`/pg-for-${kind}-in-${a.slug}`}
                                                className="inline-block rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-red hover:text-brand-red"
                                            >
                                                {kind === 'girls' ? 'Girls' : 'Boys'} PG in {a.name} ({a.count})
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        )}
                        <p className="mt-4 text-sm">
                            <Link to="/pg/bangalore" className="font-semibold text-brand-red hover:underline">
                                ← PG in Bangalore (city hub)
                            </Link>
                        </p>
                    </header>
                </div>

                <div className="mt-8 border-t border-slate-200/80 bg-white">
                    <Properties
                        hideChrome
                        initialCategory="pg"
                        initialCity="Bangalore"
                        initialProperties={initialProperties}
                        pageTitle={`${copy.h1} — listings`}
                        pageSubtitle="Filters applied for this page — scroll to refine further."
                    />
                </div>

                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <div className="mb-10 text-center">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Frequently Asked Questions</h2>
                        <p className="text-slate-500 mt-3 text-lg font-medium">Common questions about {copy.h1.toLowerCase()}</p>
                    </div>
                    <div className="space-y-4">
                        {faqs.map((faq, idx) => (
                            <details key={idx} className="group bg-white rounded-2xl border border-slate-200 shadow-sm [&_summary::-webkit-details-marker]:hidden">
                                <summary className="flex items-center justify-between cursor-pointer p-6 font-bold text-slate-900">
                                    {faq.question}
                                    <span className="relative flex-shrink-0 ml-1.5 w-5 h-5">
                                        <svg className="absolute inset-0 w-5 h-5 opacity-100 group-open:opacity-0 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
                                        <svg className="absolute inset-0 w-5 h-5 opacity-0 group-open:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4"/></svg>
                                    </span>
                                </summary>
                                <div className="px-6 pb-6 text-slate-600 leading-relaxed">
                                    {faq.answer}
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
