/**
 * Normalize API/feature strings for deduplication and icon lookup.
 * Handles snake_case, casing drift, and common synonyms.
 */

/** Lowercase, hyphens & underscores → spaces, collapse whitespace */
export function normalizeFeatureKey(raw: string): string {
    return raw
        .trim()
        .toLowerCase()
        .replace(/[-_]+/g, ' ')
        .replace(/\s+/g, ' ');
}

/** Preferred display copy when multiple raw strings collapse to one key */
const PREFERRED_LABEL: Record<string, string> = {
    'high speed wifi': 'High-speed WiFi',
    wifi: 'High-speed WiFi',
    'wi fi': 'High-speed WiFi',
    'ro water purifier': 'RO water purifier',
    'ro water': 'RO water purifier',
    'power backup': 'Power backup',
    '24/7 security': '24/7 security',
    'daily housekeeping': 'Daily housekeeping',
    housekeeping: 'Daily housekeeping',
    'washing machine': 'Washing machine',
    refrigerator: 'Refrigerator',
    fridge: 'Refrigerator',
    'nutritious food': 'Nutritious food',
    food: 'Nutritious food',
    'bike parking': 'Bike parking',
    parking: 'Parking',
    'cctv security': 'CCTV security',
    cctv: 'CCTV security',
    security: '24/7 security',
};

/**
 * When both keys exist, drop the generic one (keep the more specific label).
 * Keys must already be normalized with normalizeFeatureKey.
 */
const GENERIC_WHEN_SPECIFIC: [string, string][] = [
    ['wifi', 'high speed wifi'],
    ['wi fi', 'high speed wifi'],
    ['ro water', 'ro water purifier'],
    ['water purifier', 'ro water purifier'],
    ['security', '24/7 security'],
    ['cctv', 'cctv security'],
    ['housekeeping', 'daily housekeeping'],
    ['housekeeping', 'professional housekeeping'],
    ['tv', 'smart tv'],
    ['parking', 'bike parking'],
    ['parking', 'car parking'],
    ['parking', 'indoor & outdoor parking'],
    ['kitchen', 'common kitchen'],
    ['kitchen', 'shared kitchen'],
    ['kitchen', 'modern kitchen'],
    ['kitchen', 'fully equipped kitchen'],
    ['fridge', 'refrigerator'],
    ['food', 'nutritious food'],
];

function titleCaseWords(key: string): string {
    return key
        .split(' ')
        .filter(Boolean)
        .map((w) => {
            if (w === 'tv') return 'TV';
            if (w === 'wifi' || w === 'wi-fi') return 'WiFi';
            if (w.includes('/')) return w; // 24/7
            return w.charAt(0).toUpperCase() + w.slice(1);
        })
        .join(' ');
}

function displayLabelForKey(key: string, rawOriginal: string): string {
    if (PREFERRED_LABEL[key]) return PREFERRED_LABEL[key];
    const cleaned = rawOriginal.trim().replace(/_/g, ' ');
    if (/^[a-z_]+$/.test(rawOriginal.trim()) && rawOriginal.includes('_')) {
        return titleCaseWords(key);
    }
    if (cleaned && cleaned !== cleaned.toLowerCase() && cleaned.length > 2) {
        return cleaned;
    }
    return titleCaseWords(key);
}

function pickBetterDisplay(a: string, b: string): string {
    const score = (s: string) => {
        let sc = 0;
        if (!s.includes('_')) sc += 2;
        if (/[A-Z]/.test(s)) sc += 1;
        sc += Math.min(s.length, 40) * 0.01;
        return sc;
    };
    return score(a) >= score(b) ? a : b;
}

/**
 * Deduplicates feature strings, merges known synonyms, returns sorted display labels.
 */
export function dedupePropertyFeatures(rawFeatures: string[]): string[] {
    const list = rawFeatures.map((f) => (typeof f === 'string' ? f : String(f))).filter(Boolean);

    const byCanonical = new Map<string, string>();

    for (const raw of list) {
        const key = normalizeFeatureKey(raw);
        if (!key) continue;

        const label = displayLabelForKey(key, raw);
        const existing = byCanonical.get(key);
        if (!existing) {
            byCanonical.set(key, label);
        } else {
            byCanonical.set(key, pickBetterDisplay(existing, label));
        }
    }

    const keys = new Set(byCanonical.keys());
    for (const [generic, specific] of GENERIC_WHEN_SPECIFIC) {
        if (keys.has(generic) && keys.has(specific)) {
            byCanonical.delete(generic);
        }
    }

    return Array.from(byCanonical.values()).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
}

/**
 * Known amenity phrases, longest first, used to split owner-entered blobs like
 * "3 time sfood Wifi Lift Power backup Daily cleaning Bike parking" into separate items.
 */
const KNOWN_AMENITY_PHRASES = [
    'study table and chair', 'common washing machine', 'bed cot pillow', 'power backup', 'daily cleaning',
    'daily housekeeping', 'bike parking', 'car parking', 'game zone', 'work space', 'workspace', 'common kitchen',
    'drying area', 'smart tv', 'mug bucket', 'washing machine', 'hot water', 'ro water', 'water purifier',
    'attached bathroom', 'attached washroom', 'high speed wifi', 'cctv camera', 'cctv', 'biometric access',
    'three time food', '3 time food', '3 times food', 'food', 'meals', 'wifi', 'wi fi', 'lift', 'gym',
    'reception', 'geyser', 'wardrobe', 'cupboard', 'refrigerator', 'fridge', 'tv', 'ac', 'parking',
    'security', 'housekeeping', 'laundry', 'terrace', 'balcony', 'kitchen', 'fan', 'bed', 'pillow',
].sort((a, b) => b.length - a.length);

/** Common typos seen in owner-entered amenity text. */
const AMENITY_TYPOS: [RegExp, string][] = [
    [/\bsfood\b/gi, 'food'],
    [/\b(3|three)\s*times?\s*s?food\b/gi, '3 time food'],
    [/\bwi-?fi\b/gi, 'wifi'],
];

const AMENITY_DISPLAY: Record<string, string> = {
    '3 time food': '3 meals a day',
    'three time food': '3 meals a day',
    '3 times food': '3 meals a day',
    'bed cot pillow': 'Bed, cot & pillow',
    'mug bucket': 'Mug & bucket',
    'work space': 'Workspace',
    'ro water': 'RO water purifier',
    ac: 'AC',
    cctv: 'CCTV security',
    'smart tv': 'Smart TV',
};

function labelForPhrase(phrase: string): string {
    const key = normalizeFeatureKey(phrase);
    if (AMENITY_DISPLAY[key]) return AMENITY_DISPLAY[key];
    if (PREFERRED_LABEL[key]) return PREFERRED_LABEL[key];
    // Sentence case: "study table and chair" → "Study table and chair"
    const sentence = key.replace(/\btv\b/g, 'TV').replace(/\bwifi\b/g, 'WiFi').replace(/\bac\b/g, 'AC');
    return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

/**
 * Turns one raw feature string into clean display items:
 * - splits on commas / semicolons / pipes / bullets / new lines
 * - splits long space-separated blobs using known amenity phrases
 * - turns snake_case keys (ro_water, power_backup) into readable labels
 * - fixes common typos ("sfood")
 */
export function splitFeatureString(raw: string): string[] {
    if (!raw) return [];
    let text = String(raw);
    for (const [re, rep] of AMENITY_TYPOS) text = text.replace(re, rep);

    const parts = text
        .split(/[,;|\n•·]+|\s+-\s+|\s+&\s+(?=[A-Z])/)
        .map((p) => p.trim())
        .filter(Boolean);

    const out: string[] = [];
    for (const part of parts) {
        const words = part.split(/\s+/);
        if (words.length <= 4 && part.length <= 32) {
            out.push(part.includes('_') ? labelForPhrase(part) : part);
            continue;
        }
        // Long blob: greedy match known phrases left to right.
        let rest = normalizeFeatureKey(part);
        let unknown: string[] = [];
        const flushUnknown = () => {
            if (unknown.length) out.push(labelForPhrase(unknown.join(' ')));
            unknown = [];
        };
        while (rest.length) {
            const hit = KNOWN_AMENITY_PHRASES.find((p) => rest === p || rest.startsWith(`${p} `));
            if (hit) {
                flushUnknown();
                out.push(labelForPhrase(hit));
                rest = rest.slice(hit.length).trim();
            } else {
                const sp = rest.indexOf(' ');
                unknown.push(sp === -1 ? rest : rest.slice(0, sp));
                rest = sp === -1 ? '' : rest.slice(sp + 1);
            }
        }
        flushUnknown();
    }
    return out;
}

/** Applies splitFeatureString to a list and removes exact duplicates (case-insensitive). */
export function cleanFeatureList(rawFeatures: string[]): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of rawFeatures) {
        for (const item of splitFeatureString(raw)) {
            const k = normalizeFeatureKey(item);
            if (!k || seen.has(k)) continue;
            seen.add(k);
            out.push(item);
        }
    }
    return out;
}
