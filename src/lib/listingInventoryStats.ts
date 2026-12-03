import type { Property } from '@/types/api';

/** Parse monthly rent from card price label (e.g. `₹22,000`). Ignores Cr / sale-style prices. */
export function parseMonthlyRentInr(price: string | undefined): number | null {
    if (!price?.trim()) return null;
    if (/price on request|on request/i.test(price)) return null;
    if (/\bcr\b/i.test(price)) return null;
    const normalized = price.replace(/[, ]/g, '');
    const m = normalized.match(/(\d+(?:\.\d+)?)/);
    if (!m) return null;
    const n = parseFloat(m[1]);
    return Number.isFinite(n) && n > 0 ? n : null;
}

/** Parse "1,200 sqft" / "1200 sq ft" style strings. */
export function parseSqftFromLabel(sqft: string | undefined): number | null {
    if (!sqft?.trim() || sqft === 'On Request') return null;
    const m = String(sqft).match(/([\d,]+(?:\.\d+)?)\s*sq\s*ft/i);
    if (!m) return null;
    const n = parseFloat(m[1].replace(/,/g, ''));
    return Number.isFinite(n) && n > 0 ? n : null;
}

export function plotSqftFromProperty(p: Property): number | null {
    if (typeof p.area === 'number' && p.area > 0) return p.area;
    return parseSqftFromLabel(p.sqft);
}

export interface InventoryRentPlotStats {
    rentMinInr: number | null;
    rentMaxInr: number | null;
    plotSqftMin: number | null;
    plotSqftMax: number | null;
}

export function computeRentPlotStatsFromListings(list: Property[]): InventoryRentPlotStats {
    const rents: number[] = [];
    const plotSq: number[] = [];
    for (const p of list) {
        if (!p) continue; // Safety guard
        if (p.category === 'rent') {
            const n = parseMonthlyRentInr(p.price);
            if (n != null) rents.push(n);
        }
        if (p.category === 'plot' || (p.type || '').toLowerCase() === 'plot') {
            const sq = plotSqftFromProperty(p);
            if (sq != null) plotSq.push(sq);
        }
    }
    return {
        rentMinInr: rents.length ? Math.min(...rents) : null,
        rentMaxInr: rents.length ? Math.max(...rents) : null,
        plotSqftMin: plotSq.length ? Math.min(...plotSq) : null,
        plotSqftMax: plotSq.length ? Math.max(...plotSq) : null,
    };
}

export function formatInrRange(min: number, max: number): string {
    const a = min.toLocaleString('en-IN');
    const b = max.toLocaleString('en-IN');
    return min === max ? `₹${a}` : `₹${a} – ₹${b}`;
}

export function formatSqftRange(min: number, max: number): string {
    const a = Math.round(min).toLocaleString('en-IN');
    const b = Math.round(max).toLocaleString('en-IN');
    return min === max ? `${a} sq ft` : `${a} – ${b} sq ft`;
}

/** Live PG pricing and amenity stats for a locality, computed from available listings. */
export interface PgLocalityStats {
    count: number;
    minPrice: number | null;
    maxPrice: number | null;
    /** Median starting (lowest) monthly rent across priced listings. */
    medianPrice: number | null;
    /** Number of listings with a usable price (the sample behind min/median/max). */
    pricedCount: number;
    single: { min: number; max: number } | null;
    double: { min: number; max: number } | null;
    triple: { min: number; max: number } | null;
    amenityCounts: Record<string, number>;
}

const AMENITY_MATCHERS: ReadonlyArray<[string, RegExp]> = [
    ['high-speed-wifi', /\bwi-?fi\b|\binternet\b|\bbroadband\b/i],
    ['air-conditioning', /\ba\/?c\b|\bair[\s-]?condition/i],
    ['attached-bathroom', /\battached\s*(bath|washroom)\b|\bgeyser\b|\bhot\s*water\b/i],
    ['daily-housekeeping', /\bhousekeeping\b|\broom\s*clean/i],
    ['power-backup', /\bpower\s*backup\b|\bgenerator\b|\binverter\b/i],
    ['homely-meals', /\bfood\b|\bmeal|\bdining\b|\bbreakfast\b|\bdinner\b/i],
    ['self-cooking-kitchen', /\bkitchen\b|\bpantry\b|\bcooking\b/i],
    ['biometric-access', /\bbiometric\b|\bfingerprint\b|\brfid\b|\bsmart\s*access\b/i],
    ['cctv-surveillance', /\bcctv\b|\bsecurity\b|\bguard\b/i],
    ['laundry-service', /\blaundry\b|\bwashing\s*machine\b/i],
    ['gym-fitness-center', /\bgym\b|\bfitness\b/i],
    ['two-wheeler-parking', /\bparking\b|\bbike\b/i],
];

function positivePrices(values: Array<number | undefined>): number[] {
    return values.filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0);
}

function median(values: number[]): number | null {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function range(values: number[]): { min: number; max: number } | null {
    return values.length ? { min: Math.min(...values), max: Math.max(...values) } : null;
}

/**
 * Compute listing count, lowest starting price, per-sharing price ranges, and amenity counts for PG listings.
 * `total` is the API's total count (may exceed `list.length` when paginated).
 */
export function computePgLocalityStats(list: Property[], total?: number): PgLocalityStats {
    const starts: number[] = [];
    const single: number[] = [];
    const double: number[] = [];
    const triple: number[] = [];
    const amenityCounts: Record<string, number> = {};
    for (const p of list) {
        if (!p) continue;
        const candidates = positivePrices([p.starting_price, p.triple_price, p.double_price, p.single_price, p.private_price]);
        const fallback = candidates.length ? null : parseMonthlyRentInr(p.price);
        const start = candidates.length ? Math.min(...candidates) : fallback;
        if (start != null) starts.push(start);
        single.push(...positivePrices([p.single_price, p.private_price]));
        double.push(...positivePrices([p.double_price]));
        triple.push(...positivePrices([p.triple_price]));

        const featureText = Array.isArray(p.features) ? p.features.join(' | ') : '';
        if (featureText) {
            for (const [slug, regex] of AMENITY_MATCHERS) {
                if (regex.test(featureText)) {
                    amenityCounts[slug] = (amenityCounts[slug] ?? 0) + 1;
                }
            }
        }
    }
    return {
        count: typeof total === 'number' && total >= list.length ? total : list.length,
        minPrice: starts.length ? Math.min(...starts) : null,
        maxPrice: starts.length ? Math.max(...starts) : null,
        medianPrice: median(starts),
        pricedCount: starts.length,
        single: range(single),
        double: range(double),
        triple: range(triple),
        amenityCounts,
    };
}
