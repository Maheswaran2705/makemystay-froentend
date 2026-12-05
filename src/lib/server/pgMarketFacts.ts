import type { Property } from '@/types/api';
import { fetchPropertiesServer } from '@/lib/server/fetchPropertiesServer';
import { fetchPgLocalityStats } from '@/lib/server/localityInventory';
import type { PgLocalityStats } from '@/lib/listingInventoryStats';
import { parseMonthlyRentInr } from '@/lib/listingInventoryStats';
import { propertyMatchesPgGenderFilter } from '@/lib/propertySeoUtils';

/**
 * Live answer facts for AEO "answer pages" (PG with food, deposits & notice, locality comparisons).
 * Every figure is computed from available MakeMyStay listings at render time, and a figure is only
 * published when enough listings carry it (MIN_SAMPLE); otherwise callers fall back to general guidance.
 */

export const MIN_SAMPLE = 8;

export interface LiveAnswer {
    /** Small label above the answer, e.g. "December 2026 · live data". */
    eyebrow: string;
    /** 1–3 sentence answer that AI engines can quote. */
    answer: string;
    headers: string[];
    rows: string[][];
    footnote: string;
    /** ISO timestamp of the computation. */
    updatedIso: string;
    /** FAQ entry that repeats the answer (kept identical to the visible text). */
    faq: { question: string; answer: string };
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
/** Round displayed rupee medians to the nearest ₹50 so they read as prices, not computations. */
const inr50 = (n: number) => inr(Math.round(n / 50) * 50);

function median(values: number[]): number | null {
    if (!values.length) return null;
    const s = [...values].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function monthLabel(d = new Date()) {
    return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);
}

/** Lowest monthly price on a listing (same rule as the Rent Index). */
export function startingRent(p: Property): number | null {
    const candidates = [p.starting_price, p.triple_price, p.double_price, p.single_price, (p as { private_price?: number }).private_price]
        .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0);
    if (candidates.length) return Math.min(...candidates);
    return parseMonthlyRentInr(p.price);
}

/** Up to 300 available Bangalore PG listings (3 pages of 100). Empty array if the API is down. */
export async function loadBangalorePgListings(): Promise<Property[]> {
    const out: Property[] = [];
    try {
        for (let skip = 0; skip < 300; skip += 100) {
            const { items } = await fetchPropertiesServer({ category: 'pg', city: 'Bangalore', is_available: true, limit: 100, skip });
            out.push(...items);
            if (items.length < 100) break;
        }
    } catch {
        // fall through with what we have
    }
    return out;
}

// ---------- PG with food ----------

export function foodAnswer(list: Property[], now = new Date()): LiveAnswer | null {
    const priced = list.map((p) => ({ p, rent: startingRent(p) })).filter((x): x is { p: Property; rent: number } => x.rent != null);
    const withFood = priced.filter((x) => x.p.food === true).map((x) => x.rent);
    const withoutFood = priced.filter((x) => x.p.food !== true).map((x) => x.rent);
    if (withFood.length < MIN_SAMPLE) return null;
    const share = Math.round((withFood.length / priced.length) * 100);
    const mWith = median(withFood) as number;
    const mWithout = withoutFood.length >= MIN_SAMPLE ? median(withoutFood) : null;
    const month = monthLabel(now);
    const diff = mWithout != null ? mWith - mWithout : null;
    let answer = `As of ${month}, ${withFood.length} of ${priced.length} available PGs in Bangalore on MakeMyStay (${share}%) include meals, at a typical (median) starting rent of ${inr50(mWith)} a month, from ${inr(Math.min(...withFood))}.`;
    if (mWithout != null && diff != null) {
        answer +=
            Math.abs(diff) < 500
                ? ` PGs without meals cost about the same (median ${inr50(mWithout)}), so food is often effectively bundled in.`
                : diff > 0
                  ? ` PGs without meals have a median of ${inr50(mWithout)}, about ${inr50(diff)} less a month.`
                  : ` PGs without meals have a median of ${inr50(mWithout)}, so meal-inclusive PGs are not more expensive on average.`;
    }
    const rows: string[][] = [
        ['PGs with meals', String(withFood.length), inr50(mWith), `${inr(Math.min(...withFood))} – ${inr(Math.max(...withFood))}`],
    ];
    if (mWithout != null) {
        rows.push(['PGs without meals', String(withoutFood.length), inr50(mWithout), `${inr(Math.min(...withoutFood))} – ${inr(Math.max(...withoutFood))}`]);
    }
    return {
        eyebrow: `${month} · live data`,
        answer,
        headers: ['', 'Listings', 'Median rent', 'Range'],
        rows,
        footnote:
            'Monthly starting rent (lowest room type) across available MakeMyStay PG listings in Bangalore, recalculated hourly. "With meals" means the listing includes food in its amenities; confirm veg/non-veg and the number of meals before booking.',
        updatedIso: now.toISOString(),
        faq: { question: 'How much does a PG with food cost in Bangalore?', answer },
    };
}

// ---------- Deposit & notice period ----------

function depositMonths(p: Property, rent: number | null): number | null {
    const raw = (p as { deposit_amount?: number | string | null }).deposit_amount;
    if (raw == null || raw === '') return null;
    if (typeof raw === 'string' && /month/i.test(raw)) {
        const m = raw.match(/(\d+(?:\.\d+)?)/);
        const n = m ? parseFloat(m[1]) : NaN;
        return Number.isFinite(n) && n > 0 && n <= 6 ? n : null;
    }
    const amount = typeof raw === 'number' ? raw : parseFloat(String(raw).replace(/[^\d.]/g, ''));
    if (!Number.isFinite(amount) || amount <= 0 || !rent) return null;
    const months = amount / rent;
    return months > 0 && months <= 6 ? months : null;
}

export function depositNoticeAnswer(list: Property[], now = new Date()): LiveAnswer | null {
    const months: number[] = [];
    const notice: number[] = [];
    for (const p of list) {
        const m = depositMonths(p, startingRent(p));
        if (m != null) months.push(m);
        const d = (p as { notice_period_days?: number | null }).notice_period_days;
        if (typeof d === 'number' && d > 0 && d <= 90) notice.push(d);
    }
    const hasDeposit = months.length >= MIN_SAMPLE;
    const hasNotice = notice.length >= MIN_SAMPLE;
    if (!hasDeposit && !hasNotice) return null;
    const month = monthLabel(now);
    const parts: string[] = [];
    const rows: string[][] = [];
    if (hasDeposit) {
        const med = median(months) as number;
        const medRounded = Math.round(med * 2) / 2;
        const upToOne = Math.round((months.filter((m) => m <= 1.05).length / months.length) * 100);
        const twoPlus = Math.round((months.filter((m) => m >= 1.95).length / months.length) * 100);
        parts.push(
            `the typical security deposit for a PG in Bangalore is ${medRounded} month${medRounded === 1 ? '' : 's'}' rent (${upToOne}% of listings ask 1 month or less, ${twoPlus}% ask 2 months or more)`,
        );
        rows.push(['Security deposit', `${medRounded} month${medRounded === 1 ? '' : 's'}' rent`, `${upToOne}% ask ≤1 month · ${twoPlus}% ask ≥2 months`, String(months.length)]);
    }
    if (hasNotice) {
        const med = Math.round(median(notice) as number);
        const counts = new Map<number, number>();
        notice.forEach((d) => counts.set(d, (counts.get(d) ?? 0) + 1));
        const [modeDays, modeCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
        const modeShare = Math.round((modeCount / notice.length) * 100);
        parts.push(`the usual notice period is ${med} days (${modeShare}% of listings ask exactly ${modeDays} days)`);
        rows.push(['Notice period', `${med} days`, `${modeShare}% ask ${modeDays} days`, String(notice.length)]);
    }
    const answer = `Based on ${month} MakeMyStay listings, ${parts.join(', and ')}. The deposit is refundable after deductions for damage or unpaid dues; get the refund timeline in writing before you pay.`;
    return {
        eyebrow: `${month} · live data`,
        answer: answer.charAt(0).toUpperCase() + answer.slice(1),
        headers: ['', 'Typical', 'Spread', 'Listings'],
        rows,
        footnote:
            'Computed hourly from available MakeMyStay PG listings in Bangalore that state a deposit or notice period. Deposit is shown as a multiple of the listing’s lowest monthly rent.',
        updatedIso: now.toISOString(),
        faq: { question: 'How much deposit and notice period do PGs in Bangalore ask for?', answer: answer.charAt(0).toUpperCase() + answer.slice(1) },
    };
}

// ---------- Locality comparison ----------

export function comparisonAnswer(
    left: { name: string; stats: PgLocalityStats | null },
    right: { name: string; stats: PgLocalityStats | null },
    now = new Date(),
): LiveAnswer | null {
    const ok = (s: PgLocalityStats | null): s is PgLocalityStats => !!s && s.count > 0 && s.minPrice != null;
    if (!ok(left.stats) || !ok(right.stats)) return null;
    const L = left.stats;
    const R = right.stats;
    const month = monthLabel(now);
    const med = (s: PgLocalityStats) => (s.pricedCount >= 3 && s.medianPrice != null ? s.medianPrice : null);
    const lm = med(L);
    const rm = med(R);
    let answer = `As of ${month}, MakeMyStay lists ${L.count} PGs in ${left.name} from ${inr(L.minPrice!)} and ${R.count} in ${right.name} from ${inr(R.minPrice!)} a month.`;
    if (lm != null && rm != null) {
        const diff = Math.abs(lm - rm);
        answer +=
            diff < 500
                ? ` Typical rent is about the same (median ${inr50(lm)} vs ${inr50(rm)}), so choose on commute and lifestyle.`
                : ` ${lm < rm ? left.name : right.name} is cheaper at a median of ${inr50(Math.min(lm, rm))} versus ${inr50(Math.max(lm, rm))}.`;
    }
    const range = (r: { min: number; max: number } | null) => (r ? (r.min === r.max ? inr(r.min) : `${inr(r.min)} – ${inr(r.max)}`) : '–');
    const rows: string[][] = [
        ['Available PGs', String(L.count), String(R.count)],
        ['Median rent', lm != null ? inr50(lm) : '–', rm != null ? inr50(rm) : '–'],
        ['Starting from', inr(L.minPrice!), inr(R.minPrice!)],
        ['Single room', range(L.single), range(R.single)],
        ['Double sharing', range(L.double), range(R.double)],
        ['Triple sharing', range(L.triple), range(R.triple)],
    ].filter((r) => !(r[1] === '–' && r[2] === '–'));
    return {
        eyebrow: `${month} · live data`,
        answer,
        headers: ['', left.name, right.name],
        rows,
        footnote: 'Monthly rent across available MakeMyStay PG listings in each locality, recalculated hourly. "–" means not enough listings state that price.',
        updatedIso: now.toISOString(),
        faq: { question: `Is PG cheaper in ${left.name} or ${right.name}?`, answer },
    };
}

export async function loadComparisonAnswer(left: { slug: string; name: string }, right: { slug: string; name: string }) {
    const [ls, rs] = await Promise.all([fetchPgLocalityStats(left.slug), fetchPgLocalityStats(right.slug)]);
    return comparisonAnswer({ name: left.name, stats: ls }, { name: right.name, stats: rs });
}

// ---------- Girls / boys PG in a locality ----------

export interface GenderLocalityFacts {
    count: number;
    minPrice: number;
    medianPrice: number | null;
    answer: string;
    updatedIso: string;
}

/**
 * Live facts for /pg-for-girls-in-{area} and /pg-for-boys-in-{area}, using the same gender
 * filter as the page's listing grid so the numbers match what visitors see.
 */
export async function loadGenderLocalityFacts(
    localityName: string,
    gender: 'male' | 'female',
    now = new Date(),
): Promise<GenderLocalityFacts | null> {
    let items: Property[] = [];
    try {
        ({ items } = await fetchPropertiesServer({ category: 'pg', city: localityName, is_available: true, limit: 100 }));
    } catch {
        return null;
    }
    const rents = items
        .filter((p) => propertyMatchesPgGenderFilter(p, gender))
        .map(startingRent)
        .filter((n): n is number => n != null);
    if (!rents.length) return null;
    const min = Math.min(...rents);
    const med = rents.length >= 3 ? median(rents) : null;
    const who = gender === 'female' ? 'women' : 'men';
    const label = gender === 'female' ? 'girls' : 'boys';
    const answer =
        `As of ${monthLabel(now)}, MakeMyStay has ${rents.length} verified ${rents.length === 1 ? 'PG' : 'PGs'} in ${localityName}, Bangalore that ${rents.length === 1 ? 'takes' : 'take'} ${who}, ` +
        `starting from ${inr(min)} a month` +
        (med != null ? `, with a typical (median) rent of ${inr50(med)}` : '') +
        `. This covers ${label}-only and co-living PGs, with zero brokerage and real photos on every listing.`;
    return { count: rents.length, minPrice: min, medianPrice: med != null ? Math.round(med / 50) * 50 : null, answer, updatedIso: now.toISOString() };
}

// ---------- Girls / boys PG in Bangalore (city level) ----------

/**
 * Live answer for /pg-for-girls and /pg-for-boys: how many PGs take women/men, the typical rent,
 * and a by-area table linking to the matching /pg-for-{girls|boys}-in-{area} pages.
 * Uses the same gender filter as the listing grid.
 */
export function genderCityAnswer(
    list: Property[],
    gender: 'male' | 'female',
    areas: ReadonlyArray<{ slug: string; name: string }>,
    now = new Date(),
): (LiveAnswer & { areaLinks: { slug: string; name: string; count: number }[] }) | null {
    const matched = list.filter((p) => propertyMatchesPgGenderFilter(p, gender));
    const priced = matched.map((p) => ({ p, rent: startingRent(p) })).filter((x): x is { p: Property; rent: number } => x.rent != null);
    if (priced.length < MIN_SAMPLE) return null;
    const rents = priced.map((x) => x.rent);
    const med = median(rents) as number;
    const month = monthLabel(now);
    const who = gender === 'female' ? 'women' : 'men';
    const label = gender === 'female' ? 'girls' : 'boys';

    const byArea = areas
        .map((a) => {
            const name = a.name.toLowerCase();
            const r = priced.filter((x) => (x.p.location || '').toLowerCase().includes(name) || (x.p.title || '').toLowerCase().includes(name)).map((x) => x.rent);
            return { ...a, count: r.length, min: r.length ? Math.min(...r) : 0, med: r.length >= 3 ? median(r) : null };
        })
        .filter((a) => a.count > 0)
        .sort((a, b) => b.count - a.count);

    const top = byArea.slice(0, 3).map((a) => `${a.name} (${a.count})`).join(', ');
    const answer =
        `As of ${month}, MakeMyStay has ${priced.length} verified PGs in Bangalore that take ${who}, ` +
        `starting from ${inr(Math.min(...rents))} a month with a typical (median) rent of ${inr50(med)}. ` +
        (top ? `The most options are in ${top}. ` : '') +
        `This covers ${label}-only and co-living PGs, with zero brokerage and real photos on every listing.`;

    return {
        eyebrow: `${month} · live data`,
        answer,
        headers: ['Area', 'PGs', 'From', 'Median rent'],
        rows: byArea.map((a) => [a.name, String(a.count), inr(a.min), a.med != null ? inr50(a.med) : '—']),
        footnote: `Monthly starting rent (lowest room type) across available MakeMyStay PG listings in Bangalore that accept ${who}, recalculated on every visit. Median shown where an area has 3 or more listings.`,
        updatedIso: now.toISOString(),
        faq: { question: `How many ${label} PGs are there in Bangalore and what do they cost?`, answer },
        areaLinks: byArea.map(({ slug, name, count }) => ({ slug, name, count })),
    };
}
