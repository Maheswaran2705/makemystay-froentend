/**
 * Location name clean-up.
 *
 * Listing locations are typed in by hand in the admin panel, so the same area appears with
 * different spellings ("Bookefield" / "Brookefield", "Nagavara" / "Nagawara"). These helpers
 * map every known variant to one display name so filters, counts and area pages agree.
 *
 * The real fix is to correct the stored data in the admin panel; this keeps the site
 * consistent in the meantime and for any future typos that match these patterns.
 */

/** lower-case variant → canonical display name */
const AREA_ALIASES: Record<string, string> = {
    bookefield: 'Brookefield',
    brookfield: 'Brookefield',
    nagavara: 'Nagawara',
    verannapalya: 'Veerannapalya',
    veerannapalaya: 'Veerannapalya',
    bannergatta: 'Bannerghatta',
    'bannergatta road': 'Bannerghatta',
    'bannerghatta road': 'Bannerghatta',
    bannergata: 'Bannerghatta',
    ulsoor: 'Halasuru',
    'sarjapur road': 'Sarjapur',
    'sarjapura': 'Sarjapur',
    'btm': 'BTM Layout',
    'hsr': 'HSR Layout',
    'kadubeesanahalli': 'Kadubeesanahalli',
    'kadubeesaahalli': 'Kadubeesanahalli',
    'kadubisanahalli': 'Kadubeesanahalli',
    'marathalli': 'Marathahalli',
    'e city': 'Electronic City',
    'ecity': 'Electronic City',
    'hitech city': 'HITEC City',
    'hi-tech city': 'HITEC City',
    bengaluru: 'Bangalore',
    bangalore: 'Bangalore',
    hyderabad: 'Hyderabad',
    pune: 'Pune',
};

/** Values that are placeholders, not real places. */
const JUNK_AREAS = new Set(['location', 'unknown', 'unknown location', 'na', 'n/a', '-', 'select area', 'area']);

const KEEP_UPPER = new Set(['HSR', 'BTM', 'JP', 'KR', 'CV', 'HAL', 'ITPL', 'ORR', 'BEML', 'AECS', 'RT', 'RR', 'MG', 'BEL', 'HITEC']);

function titleCasePlace(part: string): string {
    return part
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => {
            const up = w.toUpperCase();
            if (KEEP_UPPER.has(up)) return up;
            if (/^\d/.test(w)) return w; // "1st", "7th"
            return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        })
        .join(' ');
}

/** Canonical name for a single area/city name, or '' for placeholders like "Location". */
export function canonicalAreaName(raw: string | null | undefined): string {
    const t = (raw ?? '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    const key = t.toLowerCase();
    if (JUNK_AREAS.has(key)) return '';
    if (AREA_ALIASES[key]) return AREA_ALIASES[key];
    // Keep user casing if it already looks intentional (has an uppercase letter), else title-case.
    return t === t.toLowerCase() ? titleCasePlace(t) : t;
}

/**
 * Normalises a full location string like "kadubeesanahalli, bangalore"
 * → "Kadubeesanahalli, Bangalore". Placeholder parts are dropped.
 */
export function normalizeLocationLabel(raw: string | null | undefined): string {
    if (!raw) return '';
    return String(raw)
        .split(',')
        .map((p) => canonicalAreaName(p))
        .filter(Boolean)
        .join(', ');
}

/**
 * Area name to send to the listings API. Area pages are named after the road/region
 * ("Sarjapur Road") while listings are stored under the short name ("Sarjapur").
 */
const API_AREA_NAME: Record<string, string> = {
    'sarjapur road': 'Sarjapur',
};

export function apiAreaName(name: string): string {
    const key = name.trim().toLowerCase();
    return API_AREA_NAME[key] ?? name;
}
