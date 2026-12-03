/**
 * Locality SEO Engine: Metadata Generator
 * Reuses the existing central metadata engine (pageSeoToMetadata & buildPageSEO)
 * to generate SEO Title, Meta Description, Canonical URL, Keywords, OpenGraph,
 * Twitter cards, and Robots directives for locality landing pages.
 */

import type { Metadata } from 'next';
import type { HydratedLocality } from '@/data/localities';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { buildPageSEO, type HelmetSEOProps, type PageSEOInput } from '@/lib/seo';
import { DEFAULT_OG_IMAGE } from '@/lib/siteConfig';
import type { PgLocalityStats } from '@/lib/listingInventoryStats';

const MAX_DESCRIPTION_LENGTH = 160;
/** Descriptions are filled up to this length; Google shows roughly 150-160 characters. */
const TARGET_DESCRIPTION_LENGTH = 155;
/** Keep titles within what Google typically displays before truncating. */
const MAX_TITLE_LENGTH = 60;

function inr(n: number): string {
    return `₹${n.toLocaleString('en-IN')}`;
}

/** Compact rupee amount for tight descriptions: 5500 -> "₹5.5K", 7000 -> "₹7K". */
function inrShort(n: number): string {
    if (n < 1000) return `₹${n}`;
    const k = Math.round((n / 1000) * 10) / 10;
    return `₹${k}K`;
}

/** "Triple ₹5.5K, double ₹7K, single ₹11K." from live per-sharing minimum prices (only types that exist). */
function sharingPriceSegment(stats: PgLocalityStats): string | null {
    const parts: string[] = [];
    if (stats.triple) parts.push(`triple ${inrShort(stats.triple.min)}`);
    if (stats.double) parts.push(`double ${inrShort(stats.double.min)}`);
    if (stats.single) parts.push(`single ${inrShort(stats.single.min)}`);
    if (parts.length < 2) return null; // a single price just repeats the "from" price in the lead
    const text = parts.join(', ');
    return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

/**
 * Title + description for a locality page. When live inventory stats are available, the
 * listing count and real lowest price are used (better CTR, and never contradicts the page).
 */
export function buildLocalityTitleAndDescription(
    locality: HydratedLocality,
    stats?: PgLocalityStats | null,
): { title: string; description: string } {
    const name = locality.name;
    const park = locality.nearbyTechParks[0]?.name;
    const hasCount = !!stats && stats.count > 0;
    const hasPrice = !!stats && stats.minPrice != null;

    // Brand suffix (" | MakeMyStay") is appended by buildPageSEO.
    // Titles use live inventory only (count, price range, current month), so they are never stale:
    // the page revalidates hourly and these numbers match what the page shows.
    const month = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());
    const hasRange = hasPrice && stats!.maxPrice != null && stats!.maxPrice! > stats!.minPrice!;
    const candidates: string[] = [];
    if (hasPrice && hasCount) {
        const n = stats!.count;
        if (hasRange) candidates.push(`PG in ${name}: ${n} Verified, ${inr(stats!.minPrice!)}–${inr(stats!.maxPrice!)} (${month})`);
        candidates.push(`PG in ${name}: ${n} Verified from ${inr(stats!.minPrice!)} (${month})`);
        candidates.push(`PG in ${name} – ${n} Verified from ${inr(stats!.minPrice!)}`);
    }
    if (hasPrice) candidates.push(`PG in ${name} Bangalore from ${inr(stats!.minPrice!)} – Verified`);
    candidates.push(`PG in ${name}, Bangalore – Verified, Zero Brokerage`);
    const title = candidates.find((t) => t.length <= MAX_TITLE_LENGTH) ?? candidates[candidates.length - 1];

    // Typical (median) rent is shown only with 3+ priced listings and when distinct from minPrice
    // (avoids awkward duplicates like "from ₹9,000/mo, typical ₹9,000").
    const hasDistinctMedian =
        !!stats &&
        stats.pricedCount >= 3 &&
        stats.medianPrice != null &&
        (!hasPrice || stats.medianPrice !== stats.minPrice);
    const leadBase = hasCount
        ? `${stats!.count} verified ${stats!.count === 1 ? 'PG' : 'PGs'} in ${name}, Bangalore${hasPrice ? ` from ${inr(stats!.minPrice!)}/mo` : ''}.`
        : `Find verified PGs in ${name}, Bangalore.`;
    const leadWithMedian =
        hasCount && hasDistinctMedian
            ? `${stats!.count} verified ${stats!.count === 1 ? 'PG' : 'PGs'} in ${name}, Bangalore${hasPrice ? ` from ${inr(stats!.minPrice!)}/mo` : ''}, typical ${inr(stats!.medianPrice!)}.`
            : leadBase;
    const ctaFull = 'Zero brokerage – book a free site visit today.';
    const ctaShort = 'Zero brokerage – book a free visit.';

    // Optional segments, in order of value; each is added only if it still fits.
    const rooms = stats && stats.count > 0 && !stats.single ? 'Shared rooms' : 'Shared & private rooms';

    // Bellandur: prioritize live count + starting rent + key ORR tech park landmarks within 155 chars.
    if (locality.slug === 'bellandur') {
        const bellandurDesc = hasCount
            ? `${stats!.count} verified ${stats!.count === 1 ? 'PG' : 'PGs'} in ${name}, Bangalore${hasPrice ? ` from ${inr(stats!.minPrice!)}/mo` : ''} near RMZ Ecospace & RMZ Ecoworld. ${rooms}, zero brokerage – book a free visit.`
            : `Find verified PGs in ${name}, Bangalore near RMZ Ecospace & RMZ Ecoworld. ${rooms}, zero brokerage – book a free visit.`;
        return { title, description: bellandurDesc };
    }

    // Marathahalli: include accurate local landmarks alongside live count and starting rent within 155 chars.
    if (locality.slug === 'marathahalli') {
        const marathahalliDesc = hasCount
            ? `${stats!.count} verified ${stats!.count === 1 ? 'PG' : 'PGs'} in ${name}, Bangalore${hasPrice ? ` from ${inr(stats!.minPrice!)}/mo` : ''} near Outer Ring Road & Spice Garden. ${rooms}, zero brokerage – book a visit.`
            : `Find verified PGs in ${name}, Bangalore near Outer Ring Road & Spice Garden. ${rooms}, zero brokerage – book a visit.`;
        return { title, description: marathahalliDesc };
    }

    // Koramangala: include accurate local landmarks alongside live count and starting rent within 155 chars.
    if (locality.slug === 'koramangala') {
        const koramangalaDesc = hasCount
            ? `${stats!.count} verified ${stats!.count === 1 ? 'PG' : 'PGs'} in ${name}, Bangalore${hasPrice ? ` from ${inr(stats!.minPrice!)}/mo` : ''} near Christ University & 5th Block. ${rooms}, zero brokerage – book a free visit.`
            : `Find verified PGs in ${name}, Bangalore near Christ University & 5th Block. ${rooms}, zero brokerage – book a free visit.`;
        return { title, description: koramangalaDesc };
    }

    // Electronic City: include accurate IT hub landmarks alongside live count and starting rent within 155 chars.
    if (locality.slug === 'electronic-city') {
        const ecityDesc = hasCount
            ? `${stats!.count} verified ${stats!.count === 1 ? 'PG' : 'PGs'} in ${name}, Bangalore${hasPrice ? ` from ${inr(stats!.minPrice!)}/mo` : ''} near Phase 1, Infosys & Wipro. ${rooms}, zero brokerage – book a free visit.`
            : `Find verified PGs in ${name}, Bangalore near Phase 1, Infosys & Wipro. ${rooms}, zero brokerage – book a free visit.`;
        return { title, description: ecityDesc };
    }
    const landmarkAnchor =
        locality.slug === 'koramangala'
            ? "Christ University, St. John's & 5th Block"
            : locality.slug === 'hsr-layout'
              ? '27th Main Road & Sectors 1–7'
              : locality.slug === 'jp-nagar'
                ? 'JP Nagar Metro & Bannerghatta Road'
                : locality.slug === 'jayanagar'
                  ? 'Jayanagar Metro & 4th Block'
                  : locality.slug === 'indiranagar'
                    ? 'Indiranagar Metro & 100 Ft Road'
                    : locality.slug === 'halasuru'
                      ? 'Halasuru Metro & Ulsoor Lake'
                      : locality.slug === 'aecs-layout'
                        ? 'CMRIT & Kundalahalli Metro'
                        : locality.slug === 'btm'
                          ? 'BTM Metro & Silk Board'
                          : locality.slug === 'whitefield'
                            ? 'ITPL & Kadugodi Metro'
                            : locality.slug === 'bommanahalli'
                              ? 'Bommanahalli Metro & Hosur Road'
                              : locality.slug === 'mahadevapura'
                                ? 'Phoenix Marketcity & Bagmane'
                                : locality.slug === 'hebbal'
                                  ? 'Manyata Tech Park & Hebbal Lake'
                                  : locality.slug === 'beml-layout'
                                    ? 'Brigade Tech Gardens & ITPL Rd'
                                    : locality.slug === 'brookefield'
                                      ? 'ITPL & Kundalahalli Metro'
                                      : park;
    const landmarkSegment = landmarkAnchor ? `${rooms} near ${landmarkAnchor}.` : null;
    const sharing = stats && hasCount ? sharingPriceSegment(stats) : null;

    let description: string;
    if (landmarkSegment) {
        // Prioritize preserving the configured locality landmark within 155 chars:
        // keep typical median rent when it fits alongside the landmark (shortening CTA if needed),
        // otherwise drop typical rent before ever dropping the landmark.
        const descCandidates: string[] = [];
        if (hasDistinctMedian) {
            descCandidates.push(`${leadWithMedian} ${landmarkSegment} ${ctaFull}`);
            descCandidates.push(`${leadWithMedian} ${landmarkSegment} ${ctaShort}`);
        }
        descCandidates.push(`${leadBase} ${landmarkSegment} ${ctaFull}`);
        descCandidates.push(`${leadBase} ${landmarkSegment} ${ctaShort}`);
        description =
            descCandidates.find((d) => d.length <= TARGET_DESCRIPTION_LENGTH) ??
            `${leadBase} ${ctaFull}`;
    } else {
        const accepted: string[] = [];
        if (sharing && `${leadWithMedian} ${sharing} ${ctaFull}`.length <= TARGET_DESCRIPTION_LENGTH) {
            accepted.push(sharing);
        }
        description = [leadWithMedian, ...accepted, ctaFull].join(' ');
    }

    return { title, description };
}

/**
 * Generate shared PageSEOInput for a locality page.
 */
export function generateLocalitySeoInput(locality: HydratedLocality, stats?: PgLocalityStats | null): PageSEOInput {
    const { title, description } = buildLocalityTitleAndDescription(locality, stats);

    const allKeywords = [
        locality.keywords.primary,
        ...locality.keywords.secondary,
        ...locality.keywords.commercial,
        ...locality.keywords.longTail
    ].join(', ');

    return {
        title,
        description,
        path: `/pg/${locality.slug}`,
        ogImage: DEFAULT_OG_IMAGE,
        keywords: allKeywords,
        noindex: false
    };
}

/**
 * Generate Next.js App Router Metadata object for a locality page.
 * Reuses pageSeoToMetadata to include OpenGraph, Twitter, canonical, and Robots tags.
 */
export function generateLocalityMetadata(locality: HydratedLocality, stats?: PgLocalityStats | null): Metadata {
    const input = generateLocalitySeoInput(locality, stats);
    return pageSeoToMetadata(input, { openGraphType: 'website' });
}

/**
 * Generate React Helmet SEO properties for client-side or legacy SPA rendering.
 */
export function generateLocalityHelmetSeo(locality: HydratedLocality, stats?: PgLocalityStats | null): HelmetSEOProps {
    const input = generateLocalitySeoInput(locality, stats);
    return buildPageSEO(input);
}
