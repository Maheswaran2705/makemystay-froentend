import { fetchPgLocalityStats } from '@/lib/server/localityInventory';
import type { PgLocalityStats } from '@/lib/listingInventoryStats';
import { SITE_URL } from '@/lib/siteConfig';

/**
 * Bangalore PG Rent Index — computed live from available MakeMyStay listings.
 * One loader feeds the /reports page, its JSON-LD Dataset, and the CSV download,
 * so every published figure comes from the same numbers.
 */

/** Localities covered by the index, in display order. Slugs must resolve via resolveLocalityQueryCity. */
export const RENT_INDEX_LOCALITIES: ReadonlyArray<{ slug: string; name: string }> = [
    { slug: 'hsr-layout', name: 'HSR Layout' },
    { slug: 'koramangala', name: 'Koramangala' },
    { slug: 'bellandur', name: 'Bellandur' },
    { slug: 'marathahalli', name: 'Marathahalli' },
    { slug: 'whitefield', name: 'Whitefield' },
    { slug: 'kadubeesanahalli', name: 'Kadubeesanahalli' },
    { slug: 'mahadevapura', name: 'Mahadevapura' },
    { slug: 'brookefield', name: 'Brookefield' },
    { slug: 'sarjapur-road', name: 'Sarjapur Road' },
    { slug: 'electronic-city', name: 'Electronic City' },
    { slug: 'bommanahalli', name: 'Bommanahalli' },
    { slug: 'kr-puram', name: 'KR Puram' },
    { slug: 'hoodi', name: 'Hoodi' },
    { slug: 'indiranagar', name: 'Indiranagar' },
    { slug: 'jp-nagar', name: 'JP Nagar' },
];

/** A locality needs at least this many priced listings to get a median in the index. */
export const MIN_LISTINGS_FOR_MEDIAN = 3;

export const RENT_INDEX_CSV_PATH = '/reports/bangalore-pg-rent-index.csv';
export const RENT_INDEX_PAGE_PATH = '/reports';

export interface RentIndexRow {
    slug: string;
    name: string;
    stats: PgLocalityStats;
    /** False when fewer than MIN_LISTINGS_FOR_MEDIAN priced listings — show counts and lows only. */
    hasMedian: boolean;
}

export interface RentIndexSnapshot {
    rows: RentIndexRow[];
    /** ISO timestamp of this computation. */
    computedAt: string;
    /** e.g. "December 2026" (Asia/Kolkata). */
    monthLabel: string;
    /** e.g. "2026-12" */
    monthIso: string;
    totalListings: number;
    totalPriced: number;
    /** Median of locality medians (only localities with a median). */
    cityMedian: number | null;
    cheapest: RentIndexRow | null;
    priciest: RentIndexRow | null;
}

function median(values: number[]): number | null {
    if (!values.length) return null;
    const s = [...values].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export async function loadRentIndex(now: Date = new Date()): Promise<RentIndexSnapshot> {
    const results = await Promise.all(
        RENT_INDEX_LOCALITIES.map(async (loc) => ({ ...loc, stats: await fetchPgLocalityStats(loc.slug) })),
    );
    const rows: RentIndexRow[] = results
        .filter((r): r is { slug: string; name: string; stats: PgLocalityStats } => !!r.stats && r.stats.count > 0 && r.stats.minPrice != null)
        .map((r) => ({ ...r, hasMedian: r.stats.pricedCount >= MIN_LISTINGS_FOR_MEDIAN && r.stats.medianPrice != null }));

    const withMedian = rows.filter((r) => r.hasMedian);
    const byMedian = [...withMedian].sort((a, b) => (a.stats.medianPrice as number) - (b.stats.medianPrice as number));

    const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(now);
    const parts = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', timeZone: 'Asia/Kolkata' }).formatToParts(now);
    const monthIso = `${parts.find((p) => p.type === 'year')?.value}-${parts.find((p) => p.type === 'month')?.value}`;

    return {
        rows,
        computedAt: now.toISOString(),
        monthLabel,
        monthIso,
        totalListings: rows.reduce((n, r) => n + r.stats.count, 0),
        totalPriced: rows.reduce((n, r) => n + r.stats.pricedCount, 0),
        cityMedian: median(withMedian.map((r) => r.stats.medianPrice as number)),
        cheapest: byMedian[0] ?? null,
        priciest: byMedian.length > 1 ? byMedian[byMedian.length - 1] : null,
    };
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** The one-paragraph answer AI engines should quote. Empty string when there is no live data. */
export function rentIndexQuickAnswer(s: RentIndexSnapshot): string {
    if (!s.rows.length || s.cityMedian == null) return '';
    const parts = [
        `As of ${s.monthLabel}, the typical (median) starting rent for a PG in Bangalore is ${inr(s.cityMedian)} a month`,
        `across ${s.rows.length} localities and ${s.totalListings} available MakeMyStay listings.`,
    ];
    let text = parts.join(', ');
    if (s.cheapest && s.priciest) {
        text += ` ${s.cheapest.name} is the most affordable at a median of ${inr(s.cheapest.stats.medianPrice as number)},`;
        text += ` and ${s.priciest.name} the highest at ${inr(s.priciest.stats.medianPrice as number)}.`;
    }
    return text;
}

function csvCell(v: string | number | null | undefined): string {
    if (v == null) return '';
    const str = String(v);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function rentIndexCsv(s: RentIndexSnapshot): string {
    const header = [
        'locality', 'available_pg_listings', 'priced_listings', 'median_starting_rent_inr',
        'lowest_starting_rent_inr', 'highest_starting_rent_inr',
        'single_min_inr', 'single_max_inr', 'double_min_inr', 'double_max_inr', 'triple_min_inr', 'triple_max_inr',
        'page_url', 'computed_at',
    ];
    const lines = s.rows.map((r) => [
        r.name, r.stats.count, r.stats.pricedCount, r.hasMedian ? r.stats.medianPrice : '',
        r.stats.minPrice, r.stats.maxPrice,
        r.stats.single?.min, r.stats.single?.max, r.stats.double?.min, r.stats.double?.max, r.stats.triple?.min, r.stats.triple?.max,
        `${SITE_URL}/pg/${r.slug}`, s.computedAt,
    ].map(csvCell).join(','));
    return [header.join(','), ...lines].join('\n') + '\n';
}
