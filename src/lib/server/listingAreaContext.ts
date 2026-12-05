import type { Property } from '@/types/api';
import { findPgLocationForArea } from '@/data/pgLocations';
import { fetchPropertiesServer } from '@/lib/server/fetchPropertiesServer';
import { startingRent } from '@/lib/server/pgMarketFacts';
import { formatPropertyTitle } from '@/lib/formatPropertyTitle';

/**
 * Server-side context for a listing page: how its rent compares with other live listings of the
 * same type in the same area, plus the closest-priced alternatives (rendered as real links).
 * Gives each listing page facts that are unique to it, instead of a shared template.
 */
export interface ListingAreaComparison {
    /** Paragraph shown on the page and reused as an FAQ answer. */
    text: string;
    question: string;
    areaName: string;
    areaSlug: string;
    updatedIso: string;
}

const MIN_PEERS = 3;

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const inr50 = (n: number) => inr(Math.round(n / 50) * 50);

function median(values: number[]): number {
    const s = [...values].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function ordinal(n: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return `${n}${suffixes[(v - 20) % 10] ?? suffixes[v] ?? suffixes[0]}`;
}

function typeLabel(p: Property): { one: string; many: string } {
    const t = (p.type || '').trim();
    if (!t || /^pg$/i.test(t) || p.category === 'pg') return { one: 'PG', many: 'PGs' };
    return { one: `${t} flat`, many: `${t} flats` };
}

export async function buildListingAreaContext(
    property: Property,
    now = new Date(),
): Promise<{ similar: Property[]; comparison: ListingAreaComparison | null } | null> {
    const area = findPgLocationForArea(property.location);
    if (!area) return null;

    let items: Property[] = [];
    try {
        ({ items } = await fetchPropertiesServer({
            category: property.category,
            city: area.name,
            is_available: true,
            limit: 100,
        }));
    } catch {
        return null;
    }

    const sameType = (p: Property) => (p.type || '').trim().toLowerCase() === (property.type || '').trim().toLowerCase();
    const peers = items.filter((p) => String(p.id) !== String(property.id) && sameType(p));
    const ownRent = startingRent(property);

    // Closest-priced alternatives first (falls back to newest order when this listing has no price).
    const priced = peers.map((p) => ({ p, rent: startingRent(p) }));
    const similar = (ownRent != null
        ? [...priced].sort((a, b) => Math.abs((a.rent ?? Infinity) - ownRent) - Math.abs((b.rent ?? Infinity) - ownRent))
        : priced
    )
        .slice(0, 6)
        .map((x) => x.p);

    let comparison: ListingAreaComparison | null = null;
    const peerRents = priced.map((x) => x.rent).filter((n): n is number => n != null);
    if (ownRent != null && peerRents.length >= MIN_PEERS) {
        const all = [...peerRents, ownRent];
        const med = median(all);
        const total = all.length;
        const rank = all.filter((r) => r < ownRent).length + 1; // 1 = cheapest
        const diff = ownRent - med;
        const name = formatPropertyTitle(property.title) || property.title || 'This listing';
        const { many } = typeLabel(property);
        const month = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(now);
        const position =
            Math.abs(diff) < 300
                ? `close to the area's typical (median) starting rent of ${inr50(med)}`
                : diff < 0
                  ? `about ${inr50(-diff)} a month below the area's typical (median) starting rent of ${inr50(med)}`
                  : `about ${inr50(diff)} a month above the area's typical (median) starting rent of ${inr50(med)}`;
        const text =
            `${name} starts at ${inr(ownRent)} a month, ${position}. ` +
            `As of ${month}, it is the ${
                rank <= Math.ceil(total / 2)
                    ? rank === 1 ? 'most affordable' : `${ordinal(rank)} most affordable`
                    : total - rank + 1 === 1 ? 'highest-priced' : `${ordinal(total - rank + 1)} highest-priced`
            } of ${total} available ${many} in ${area.name} on MakeMyStay ` +
            `(range ${inr(Math.min(...all))} – ${inr(Math.max(...all))}).`;
        comparison = {
            text,
            question: `Is ${name} good value for ${area.name}?`,
            areaName: area.name,
            areaSlug: area.slug,
            updatedIso: now.toISOString(),
        };
    }

    return { similar, comparison };
}
