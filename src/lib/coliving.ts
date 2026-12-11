import type { Property } from '@/types/api';
import type { PageSEOInput } from '@/lib/seo';

/** A coliving page is indexable only with at least this many live coliving listings. */
export const COLIVING_MIN_LISTINGS = 5;

/**
 * Areas with enough coliving listings for their own /coliving-in-{slug} page (checked 11 Dec 2026).
 * Used for internal links and the sitemap; the page itself re-checks live inventory and noindexes
 * when it falls below COLIVING_MIN_LISTINGS.
 */
export const COLIVING_AREA_SLUGS: ReadonlySet<string> = new Set([
    'marathahalli',
    'whitefield',
    'bellandur',
    'btm',
    'kadubeesanahalli',
    'koramangala',
    'electronic-city',
    'hsr-layout',
    'mahadevapura',
]);

const COLIVING_RE = /co-?\s?liv|colive/i;

/** Listings branded as coliving (e.g. "Livoza Premium Coliving", "Pro Colive PG"). */
export function isColivingProperty(p: Pick<Property, 'title'> & { property_name?: string }): boolean {
    return COLIVING_RE.test(`${p.title ?? ''} ${p.property_name ?? ''}`);
}

export function colivingPath(slug: string): string {
    return `/coliving-in-${slug}`;
}

export interface ColivingFacts {
    count: number;
    minPrice: number | null;
    medianPrice: number | null;
    updatedIso: string;
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function colivingSeo(name: string, slug: string, facts: ColivingFacts | null, now = new Date()): PageSEOInput {
    const path = colivingPath(slug);
    if (!facts || facts.count === 0 || facts.minPrice == null) {
        return {
            title: `Coliving in ${name}, Bangalore`,
            description: `Verified coliving PGs in ${name}${name === 'Bangalore' ? '' : ', Bangalore'} with WiFi, housekeeping and meals. Real photos, zero brokerage on MakeMyStay.`,
            path,
        };
    }
    const month = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(now);
    const n = facts.count;
    const titles = [
        `Coliving in ${name}: ${n} Verified from ${inr(facts.minPrice)} (${month})`,
        `Coliving in ${name}: ${n} Verified from ${inr(facts.minPrice)}`,
        `Coliving in ${name} from ${inr(facts.minPrice)}`,
    ];
    const typical = facts.medianPrice != null ? `, typical ${inr(facts.medianPrice)}` : '';
    return {
        title: titles.find((t) => t.length <= 60) ?? titles[titles.length - 1],
        description: `${n} verified coliving ${n === 1 ? 'space' : 'spaces'} in ${name}${name === 'Bangalore' ? '' : ', Bangalore'} from ${inr(facts.minPrice)}/mo${typical}. WiFi, housekeeping, meals. Real photos, zero brokerage.`.slice(0, 160),
        path,
    };
}
