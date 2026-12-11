import type { PgLocalityStats } from '@/lib/listingInventoryStats';
import { buildPropertyOgImageUrl } from '@/lib/ogImage';
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/siteConfig';
import type { Property } from '@/types/api';
import { formatPropertyTitle } from '@/lib/formatPropertyTitle';

export interface PageSEOInput {
    title: string;
    description: string;
    path?: string;
    /** Override full canonical URL */
    canonicalUrl?: string;
    ogImage?: string;
    noindex?: boolean;
    /** Comma-separated keywords for legacy crawlers / internal tools */
    keywords?: string;
}

export interface HelmetSEOProps {
    title: string;
    description: string;
    canonicalHref: string;
    ogImage?: string;
    noindex?: boolean;
    keywords?: string;
}

/**
 * Build absolute canonical path (leading slash, no trailing slash except root).
 */
export function canonicalPath(path: string): string {
    if (!path || path === '/') return '/';
    const p = path.startsWith('/') ? path : `/${path}`;
    return p.replace(/\/+$/, '') || '/';
}

export function absoluteUrl(path: string): string {
    const p = canonicalPath(path);
    if (p === '/') return SITE_URL;
    return `${SITE_URL}${p}`;
}

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;

/** "PGs in Bangalore — Bangalore" / "Bangalore, Bangalore" -> single mention. */
function dedupeCity(text: string): string {
    return text.replace(/\b(Bangalore|Bengaluru)(\s*[,—–-]\s*|\s+)\1\b/gi, '$1');
}

/** Keep titles under ~60 chars: drop the brand suffix first, then cut at a word boundary. */
function fitTitle(stripped: string, hasBrandSuffix: boolean): string {
    const withBrand = hasBrandSuffix ? stripped : `${stripped} | MakeMyStay`;
    if (withBrand.length <= TITLE_MAX) return withBrand;
    if (stripped.length <= TITLE_MAX) return stripped;
    const cut = stripped.slice(0, TITLE_MAX);
    const lastSpace = cut.lastIndexOf(' ');
    const trimmed = (lastSpace > 30 ? cut.slice(0, lastSpace) : cut).replace(/[\s|–—,:&-]+$/, '');
    // Don't end on a dangling connector word ("... Coliving &", "... What")
    return trimmed.replace(/(\s+(and|or|to|for|in|of|the|a|an|with|what|which|how|vs))+$/i, '').replace(/[\s|–—,:&-]+$/, '');
}

/** Cut descriptions at a sentence/word boundary instead of mid-word. */
function fitDescription(text: string): string {
    const t = text.replace(/\s+/g, ' ').trim();
    if (t.length <= DESCRIPTION_MAX) return t;
    const cut = t.slice(0, DESCRIPTION_MAX);
    const lastSentence = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
    if (lastSentence > 90) return cut.slice(0, lastSentence + 1);
    const lastSpace = cut.lastIndexOf(' ');
    return cut.slice(0, lastSpace > 90 ? lastSpace : DESCRIPTION_MAX).replace(/[\s,;:–—-]+$/, '') + '…';
}

/**
 * Values for react-helmet-async (title, meta, link).
 */
export function buildPageSEO(input: PageSEOInput): HelmetSEOProps {
    const canonicalHref = input.canonicalUrl ?? absoluteUrl(input.path ?? '/');
    const stripped = input.title
        .replace(/(\s*[|–—-]\s*MakeMyStay(?:\.ai)?)+$/i, '')
        .trim();
    const hasBrandSuffix = /makemystay/i.test(stripped);
    const cleanTitle = dedupeCity(stripped);
    const title = fitTitle(cleanTitle, hasBrandSuffix);
    return {
        title,
        description: fitDescription(dedupeCity(input.description)),
        canonicalHref,
        ogImage: input.ogImage ?? DEFAULT_OG_IMAGE,
        noindex: input.noindex,
        keywords: input.keywords,
    };
}

/** Query keys allowed on `/pg/:slug` (listing UI + programmatic filters). */
const PG_LISTING_QUERY_KEYS = new Set([
    'cat',
    'city',
    'type',
    'min',
    'max',
    'sort',
    'q',
    'wifi',
    'food',
    'ac',
    'price',
    'gender',
    'page',
]);

export function pgListingQueryIsClean(searchParams: URLSearchParams): boolean {
    for (const k of searchParams.keys()) {
        if (!PG_LISTING_QUERY_KEYS.has(k)) return false;
        if (k === 'page' && !isValidListingPageParam(searchParams.get('page'))) return false;
    }
    return true;
}

/** Stable path for canonical + sharing (always canonicalize locality pages to clean URL without filter query params). */
export function stablePgListingCanonical(slug: string, _searchParams?: URLSearchParams): string {
    return `/pg/${slug}`;
}

/**
 * PG locality SEO with optional filter query (wifi / food / AC / price tier).
 * Unknown query keys → noindex to avoid soft-404 / spam patterns.
 */
export function pgLocationSeoWithQuery(
    locationName: string,
    slug: string,
    searchParams: URLSearchParams
): PageSEOInput {
    const path = stablePgListingCanonical(slug, searchParams);
    const wifi = searchParams.get('wifi') === 'true';
    const food = searchParams.get('food') === 'true';
    const ac = searchParams.get('ac') === 'true';
    const genderRaw = searchParams.get('gender');
    const gender = genderRaw?.trim().toLowerCase();
    
    // Primary title structure for Locality pages: 50-60 chars limit
    let title = `PG in ${locationName} | Best Coliving`;
    if (wifi || food || ac) {
        title = `Furnished PG in ${locationName}`;
    }

    const tags: string[] = [];
    if (gender === 'male' || gender === 'female') {
        tags.push(gender === 'male' ? 'Boys PG' : 'Girls PG');
    }
    if (tags.length) {
        title = `${tags[0]} in ${locationName}`;
    }

    const description = `Find verified PGs, co-living spaces, rental homes, 1 BHK, 2 BHK and furnished apartments in ${locationName}, Bangalore with makemystay.ai.`;

    return {
        title,
        description,
        path,
    };
}

export function pgLocationSeo(locationName: string, slug: string): PageSEOInput {
    return pgLocationSeoWithQuery(locationName, slug, new URLSearchParams());
}

/** SEO for `/rent/:slug` locality hub (flats & houses on rent). */
export function rentLocationHubSeo(locationName: string, slug: string): PageSEOInput {
    return {
        title: `1 BHK for Rent in ${locationName}`,
        description: `Find verified 1 BHK, 2 BHK, and rental homes in ${locationName}, Bangalore. Zero brokerage, real photos, and transparent pricing on makemystay.ai.`.slice(0, 155),
        path: `/rent/${slug}`,
    };
}

/** Long-tail: `/pg-for-boys-in-:slug` and `/pg-for-girls-in-:slug` (and men/women aliases). */
export function pgGenderLocalitySeo(
    locationName: string,
    slug: string,
    variant: 'male' | 'female' | 'men' | 'women',
    live?: { count: number; minPrice: number; medianPrice: number | null } | null,
): PageSEOInput {
    const isMale = variant === 'male' || variant === 'men';
    const pathPrefix = isMale ? 'pg-for-boys-in' : 'pg-for-girls-in';
    const label = isMale ? 'Boys PG' : 'Girls PG';
    const path = `/${pathPrefix}-${slug}`;
    if (!live || live.count <= 0) {
        return {
            title: `${label} in ${locationName}, Bangalore`,
            description: `Find safe, verified ${label.toLowerCase()} in ${locationName}, Bangalore with WiFi, meals, and security. Zero brokerage on makemystay.ai.`,
            path,
        };
    }
    const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
    const month = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());
    const n = live.count;
    const titles = [
        `${label} in ${locationName}: ${n} Verified from ${inr(live.minPrice)} (${month})`,
        `${label} in ${locationName}: ${n} Verified from ${inr(live.minPrice)}`,
        `${label} in ${locationName} from ${inr(live.minPrice)}`,
    ];
    const typical = live.medianPrice != null ? `, typical ${inr(live.medianPrice)}` : '';
    const extra = isMale ? 'WiFi, meals, housekeeping.' : 'CCTV, WiFi, meals.';
    return {
        title: titles.find((t) => t.length <= 60) ?? titles[titles.length - 1],
        description: `${n} verified ${isMale ? 'boys' : 'girls'} ${n === 1 ? 'PG' : 'PGs'} in ${locationName}, Bangalore from ${inr(live.minPrice)}/mo${typical}. ${extra} Zero brokerage, real photos.`.slice(0, 160),
        path,
    };
}


function normalizeLocationForSeo(location: string | undefined): string {
    const raw = (location || '').replace(/\s+/g, ' ').trim();
    if (!raw) return 'Bangalore';
    return /bangalore/i.test(raw) ? raw : `${raw}, Bangalore`;
}

/**
 * Monthly rent for titles, e.g. "₹16,000". Returns null for sale/plot listings, "on request"
 * prices, or values that can't be a monthly rent, so titles never show a sale price as rent.
 */
function monthlyRentLabel(property: Property): string | null {
    const category = String(property.category || '').toLowerCase();
    if (category === 'buy' || category === 'plot' || category === 'sale') return null;
    const raw = String(property.price ?? '').trim();
    if (!raw || /request|negotiable/i.test(raw)) return null;
    const digits = raw.replace(/[^\d]/g, '');
    const value = digits ? Number(digits) : NaN;
    if (!Number.isFinite(value) || value < 1000 || value > 500000) return null;
    return `₹${value.toLocaleString('en-IN')}`;
}

function buildPropertyMetaTitle(property: Property): string {
    const location = property.location ? property.location.split(',')[0].trim() : 'Bangalore';
    const typeLower = (property.type || '').toLowerCase();
    const isPgType = ['pg', 'hostel', 'coliving'].some(t => typeLower.includes(t));
    const isPG = property.category === 'pg' || isPgType;
    const bhk = property.type || '1BHK';
    const name = formatPropertyTitle(property.title) || property.title || 'Property';

    // Build the longest title that fits in ~60 chars by dropping optional parts,
    // instead of cutting words in half (e.g. "… | Furnish").
    const fit = (candidates: string[]) => candidates.find((c) => c.length <= 60) ?? candidates[candidates.length - 1];

    const rent = monthlyRentLabel(property);

    if (isPG) {
        return fit([
            ...(rent
                ? [
                      `${name} - PG in ${location} from ${rent}/mo`,
                      `${name}, ${location} - from ${rent}/mo`,
                      `${name} - PG from ${rent}/mo`,
                  ]
                : []),
            `${name} - PG in ${location} | MakeMyStay`,
            `${name} - PG in ${location}`,
            `${name} | PG in ${location}`,
            name,
        ]);
    }

    const rentPrefix = bhk.toLowerCase().includes('bhk') || bhk.toLowerCase().includes('rk')
        ? bhk
        : 'Flat';
    const category = String(property.category || '').toLowerCase();
    if (category === 'buy' || category === 'plot') {
        return fit([
            `${name} - ${rentPrefix} for Sale in ${location} | MakeMyStay`,
            `${name} - ${rentPrefix} for Sale in ${location}`,
            `${name} - for Sale in ${location}`,
            name,
        ]);
    }
    return fit([
        ...(rent
            ? [
                  `${name} - ${rentPrefix} in ${location}, ${rent}/mo`,
                  `${name}, ${location} - ${rent}/mo`,
              ]
            : []),
        `${name} - ${rentPrefix} for Rent in ${location} | MakeMyStay`,
        `${name} - ${rentPrefix} for Rent in ${location}`,
        `${name} - ${rentPrefix} in ${location}`,
        name,
    ]);
}

function buildPropertyMetaDescription(property: Property): string {
    const name = formatPropertyTitle(property.title) || property.title || 'This property';
    const type = (property.type || 'property').trim();
    const location = normalizeLocationForSeo(property.location);
    const price = (property.price || '').trim();
    const hasPrice = Boolean(price) && !/request|negotiable/i.test(price);

    const category = String(property.category || '').toLowerCase();
    if (category === 'buy' || category === 'plot') {
        const saleText = hasPrice ? ` priced at ${price}` : '';
        return `${name} is a verified ${type} for sale in ${location}${saleText}. Real photos, zero brokerage. Book a site visit on MakeMyStay.ai.`.slice(0, 160);
    }
    const priceText = hasPrice ? ` from ${price}/month` : '';
    return `${name} is a verified ${type} for rent in ${location}${priceText}. Real photos, zero brokerage. Book a site visit on MakeMyStay.ai.`.slice(0, 160);
}

/** Meta + canonical for detail pages (handled via /pg/ or /rent/ routers). */
export function propertyDetailPageSeo(property: Property, detailPath: string): PageSEOInput {
    const path = detailPath; // Use the verified path from getPropertyDetailPath
    const description = buildPropertyMetaDescription(property);
    const keywords = [
        formatPropertyTitle(property.title),
        property.type,
        property.location,
        normalizeLocationForSeo(property.location),
        'Bangalore rent',
        'PG coliving',
        'property visit booking',
        'verified property listing',
        'makemystay.ai',
    ]
        .filter(Boolean)
        .join(', ');
    return {
        title: buildPropertyMetaTitle(property),
        description,
        path,
        ogImage: buildPropertyOgImageUrl(property),
        keywords,
    };
}

export interface PgBangaloreHubSeoStats {
    count?: number | null;
    minPrice?: number | null;
}

/** City hub: `/pg/bangalore` — primary “PG in Bangalore” landing. Uses live inventory when available. */
export function pgBangaloreHubSeo(stats?: PgBangaloreHubSeoStats | PgLocalityStats | null): PageSEOInput {
    const count = typeof stats?.count === 'number' && stats.count > 0 ? stats.count : null;
    const minPrice = typeof stats?.minPrice === 'number' && stats.minPrice > 0 ? stats.minPrice : null;
    const formattedMin = minPrice != null ? `₹${minPrice.toLocaleString('en-IN')}` : null;

    const title = formattedMin
        ? `PG in Bangalore from ${formattedMin} | Verified Stays`
        : 'PG in Bangalore | Verified Stays & Coliving';

    let description: string;
    if (count != null && formattedMin != null) {
        description = `Browse ${count} verified PGs in Bangalore from ${formattedMin}/mo in Whitefield, Marathahalli, HSR, Bellandur & Koramangala. Real photos, zero brokerage.`;
    } else if (count != null) {
        description = `Browse ${count} verified PGs in Bangalore across Whitefield, Marathahalli, HSR, Bellandur & Koramangala. Real photos, transparent rent & zero brokerage.`;
    } else if (formattedMin != null) {
        description = `Browse verified PGs in Bangalore from ${formattedMin}/mo in Whitefield, Marathahalli, HSR, Bellandur & Koramangala. Real photos, zero brokerage.`;
    } else {
        description =
            'Browse verified PGs in Bangalore across Whitefield, Marathahalli, HSR, Bellandur & Koramangala. Real photos, transparent rent & zero brokerage.';
    }

    return {
        title,
        description,
        path: '/pg/bangalore',
        canonicalUrl: 'https://makemystay.ai/pg/bangalore',
    };
}

/** City hub: `/rent/bangalore` — primary “flats & houses for rent in Bangalore” landing. */
export function rentBangaloreHubSeo(): PageSEOInput {
    return {
        title: 'Flats & Houses for Rent in Bangalore | Zero Brokerage',
        description:
            'Browse verified flats and houses for rent in Bangalore with zero brokerage. Compare rent across Koramangala, Whitefield, Bellandur & more.',
        path: '/rent/bangalore',
    };
}

/** City hub: `/buy/in/bangalore` — primary “buy in Bangalore” landing. */
export function buyBangaloreHubSeo(): PageSEOInput {
    return {
        title: 'Buy Property in Bangalore | Verified Flats & Homes',
        description:
            'Explore verified apartments, 2BHK/3BHK flats, and homes for sale in Bangalore. Compare prices and shortlist with zero broker bias.',
        path: '/buy/in/bangalore',
    };
}

/** City hub: `/plots/in/bangalore` — primary “plots in Bangalore” landing. */
export function plotBangaloreHubSeo(): PageSEOInput {
    return {
        title: 'Plots & Land for Sale in Bangalore | Verified Listings',
        description:
            'Browse verified residential plots and land parcels in Bangalore. Compare sizes, locations, and pricing with transparent listings.',
        path: '/plots/in/bangalore',
    };
}

const PG_FEATURE_PATHS: Record<string, 'wifi' | 'food' | 'ac' | 'girls' | 'boys' | 'single'> = {
    '/pg-with-wifi': 'wifi',
    '/pg-with-food': 'food',
    '/pg-with-ac': 'ac',
    '/pg-for-girls': 'girls',
    '/pg-for-boys': 'boys',
    '/pg-single-room': 'single',
};

export function pgFeaturePathToKind(pathname: string): 'wifi' | 'food' | 'ac' | 'girls' | 'boys' | 'single' | undefined {
    return PG_FEATURE_PATHS[pathname];
}

export function pgFeatureLandingSeo(feature: 'wifi' | 'food' | 'ac' | 'girls' | 'boys' | 'single'): PageSEOInput {
    const titles = {
        wifi: 'PG with WiFi in Bangalore | Verified Stays',
        food: 'PG with Food in Bangalore | Verified Meals',
        ac: 'PG with AC in Bangalore | Verified AC Rooms',
        girls: 'Girls PG in Bangalore | Verified & Safe',
        boys: 'Boys PG in Bangalore | Verified Coliving',
        single: 'Single Room PG in Bangalore | Private Rooms',
    };
    const desc = {
        wifi: 'Looking for PG with reliable WiFi in Bangalore? Explore verified paying guest stays with transparent pricing and book online.',
        food: 'Find PG with meals in Bangalore. Compare verified listings and enquire on MakeMyStay.ai today.',
        ac: 'Discover air-conditioned PG rooms in Bangalore. Verified listings with clear amenities — compare rent and book a visit.',
        girls: 'Find safe, verified ladies PG in Bangalore. CCTV, security, and meal inclusive stays for students and working women.',
        boys: 'Search for boys PG in Bangalore. Managed stays with WiFi, food, and housekeeping for early career tech professionals.',
        single: 'Browse private single occupancy PG rooms in Bangalore. No roommate stress — premium verified coliving options.',
    };
    const paths = {
        wifi: '/pg-with-wifi',
        food: '/pg-with-food',
        ac: '/pg-with-ac',
        girls: '/pg-for-girls',
        boys: '/pg-for-boys',
        single: '/pg-single-room',
    };
    return {
        title: titles[feature],
        description: desc[feature],
        path: paths[feature],
    };
}

/** Comparison guide `/pg-vs-flat-bangalore`. */
export function pgVsFlatBangaloreSeo(): PageSEOInput {
    return {
        title: 'PG vs Flat in Bangalore: Which is Better? (2026)',
        description:
            'Compare PG and rented flats in Bangalore — deposits, meals, independence. Plus FAQs for students and working professionals.',
        path: '/pg-vs-flat-bangalore',
    };
}

/** Homepage title/description for high-conversion SEO (SEO audit Appendix A). */
export function buildHomeSEO(): PageSEOInput {
    return {
        title: 'PG in Bangalore: Verified PGs & Flats',
        description:
            'Find verified PG in Bangalore, co-living, 1 BHK and 2 BHK flats with real photos, transparent pricing and zero brokerage. Book a visit on MakeMyStay.ai.',
        path: '/',
    };
}

/** `/about` — trust & E-E-A-T (audit). */
export function buildAboutPageSEO(): PageSEOInput {
    return {
        title: 'About MakeMyStay | Verified Rentals & PG in Bangalore',
        description:
            'MakeMyStay.ai helps you find verified PGs and rentals in Bangalore without brokers. Learn about our mission and how we verify listings.',
        path: '/about',
    };
}

/** `/how-we-verify` — verification story (audit). */
export function buildHowWeVerifyPageSEO(): PageSEOInput {
    return {
        title: 'How MakeMyStay Verifies Properties | Trust & Safety',
        description:
            'Our verification process — photo audit, on-site checks, ID and rent benchmarking — so you can shortlist PGs with confidence.',
        path: '/how-we-verify',
    };
}

/** `/contact-us` */
export function buildContactPageSEO(): PageSEOInput {
    return {
        title: 'Contact MakeMyStay | PG & Rental Support Bangalore',
        description:
            'Reach MakeMyStay at +91 81500 99911 or connect@makemystay.ai for PG enquiries and operator onboarding. Office: HSR Layout.',
        path: '/contact-us',
    };
}

/** `/blog` index */
export function buildBlogIndexSEO(postCount = 0): PageSEOInput {
    const countBit = postCount > 0 ? `${postCount}+ ` : '';
    return {
        title: 'Guides & Insights — PG & Rent in Bangalore (2026)',
        description: `${countBit}expert guides on PG in Bangalore, area-wise rent, legal checklists, and verified rentals — updated for 2026.`,
        path: '/blog',
    };
}

/** `/pg-near-me` */
export function buildPgNearMeSEO(): PageSEOInput {
    return {
        title: 'PG Near Me in Bangalore — Verified PG Rooms with WiFi & Food',
        description:
            'Find verified PG near you in Bangalore — rooms with WiFi, meals, AC & 24/7 security in Koramangala, Whitefield, HSR, BTM & more. Real photos, zero brokerage on MakeMyStay.ai.',
        keywords: 'pg near me, pg nearby, pg in bangalore, paying guest near me, coliving near me',
        path: '/pg-near-me',
    };
}

/** `/pg-nearby` */
export function buildPgNearbySEO(): PageSEOInput {
    return {
        title: 'PG Nearby in Bangalore | Verified Paying Guest Stays Near You',
        description:
            'Find verified PG nearby with real photos, transparent monthly rent, WiFi, meals, and zero brokerage across top Bangalore localities.',
        keywords: 'pg nearby, pg near me, pg in bangalore, nearby pg for boys, nearby pg for girls',
        path: '/pg-nearby',
    };
}

export function buildFlatsInBangaloreSEO(): PageSEOInput {
    return {
        title: 'Flats for Rent in Bangalore — Verified 1BHK, 2BHK & 3BHK | MakeMyStay',
        description:
            'Browse verified flats for rent in Bangalore — 1BHK, 1RK, 2BHK, 3BHK and furnished apartments. Real photos, transparent pricing, zero brokerage. Book a site visit on MakeMyStay.ai.',
        keywords: 'flat for rent, flat for rent in bangalore, apartment for rent, 1bhk for rent, 2bhk for rent',
        path: '/flats-in-bangalore',
    };
}

export function build1BhkSEO(): PageSEOInput {
    return {
        title: '1 BHK for Rent in Bangalore — Verified Flats, Zero Brokerage | MakeMyStay',
        description:
            'Find verified 1 BHK flats for rent in Bangalore — Koramangala, Whitefield, HSR Layout, BTM, Indiranagar & more. Real photos, transparent pricing, zero brokerage. Book a free site visit on MakeMyStay.ai.',
        keywords: '1 bhk for rent in bangalore, 1 bhk flat for rent bangalore, 1bhk in bangalore, furnished 1bhk bangalore, 1 bhk apartments bangalore',
        path: '/1bhk',
    };
}

export interface BhkLocalitySeoStats {
    count?: number | null;
    minPrice?: number | null;
    landmark?: string | null;
}

function buildBhkLocalityTitleAndDescription(
    bhkLabel: '1 BHK' | '2 BHK' | '1 RK',
    localityName: string,
    stats?: BhkLocalitySeoStats | null,
): { title: string; description: string } {
    const count = typeof stats?.count === 'number' && stats.count > 0 ? stats.count : null;
    const minPrice = typeof stats?.minPrice === 'number' && stats.minPrice > 0 ? stats.minPrice : null;
    const formattedMin = minPrice != null ? `₹${minPrice.toLocaleString('en-IN')}` : null;
    const landmark = stats?.landmark?.trim() || null;

    const titleCandidates: string[] = [];
    if (count != null && formattedMin != null) {
        titleCandidates.push(`${bhkLabel} Flats for Rent in ${localityName} – ${count} from ${formattedMin}`);
        titleCandidates.push(`${bhkLabel} in ${localityName} – ${count} Verified from ${formattedMin}`);
    } else if (count != null) {
        titleCandidates.push(`${bhkLabel} Flats for Rent in ${localityName} – ${count} Verified`);
    }
    titleCandidates.push(`${bhkLabel} Flats for Rent in ${localityName}, Bangalore`);
    titleCandidates.push(`${bhkLabel} for Rent in ${localityName}`);
    const title = titleCandidates.find((t) => t.length <= TITLE_MAX) ?? titleCandidates[titleCandidates.length - 1];

    const noun = count === 1 ? 'flat' : 'flats';
    const descCandidates: string[] = [];
    if (count != null && formattedMin != null) {
        if (landmark) {
            descCandidates.push(
                `Browse ${count} verified ${bhkLabel} ${noun} & apartments for rent in ${localityName}, Bangalore from ${formattedMin}/mo near ${landmark}. Zero brokerage.`
            );
            descCandidates.push(
                `Browse ${count} verified ${bhkLabel} ${noun} & apartments in ${localityName} from ${formattedMin}/mo near ${landmark}. Real photos, zero brokerage.`
            );
            descCandidates.push(
                `${count} verified ${bhkLabel} ${noun} for rent in ${localityName} from ${formattedMin}/mo near ${landmark}. Real photos, zero brokerage.`
            );
        }
        descCandidates.push(
            `Browse ${count} verified ${bhkLabel} ${noun} & apartments for rent in ${localityName}, Bangalore from ${formattedMin}/mo. Real photos & zero brokerage.`
        );
        descCandidates.push(
            `${count} verified ${bhkLabel} ${noun} for rent in ${localityName}, Bangalore from ${formattedMin}/mo. Real photos, transparent rent & zero brokerage.`
        );
    } else {
        if (landmark) {
            descCandidates.push(
                `Explore verified ${bhkLabel} flats & apartments for rent in ${localityName}, Bangalore near ${landmark}. Real photos, transparent rent & zero brokerage.`
            );
        }
        descCandidates.push(
            `Explore verified ${bhkLabel} flats & apartments for rent in ${localityName}, Bangalore. Real photos, transparent monthly rent, and zero brokerage.`
        );
    }

    const description =
        descCandidates.find((d) => d.length <= DESCRIPTION_MAX) ??
        descCandidates[descCandidates.length - 1];

    return { title, description };
}

export function build1BhkLocalitySEO(
    localityName: string,
    slug: string,
    stats?: BhkLocalitySeoStats | null,
): PageSEOInput {
    const { title, description } = buildBhkLocalityTitleAndDescription('1 BHK', localityName, stats);
    return {
        title,
        description,
        keywords: `1 bhk for rent in ${localityName.toLowerCase()}, 1 bhk in ${localityName.toLowerCase()}, 1 bhk flats in ${localityName.toLowerCase()}, 1 bhk apartments in ${localityName.toLowerCase()}`,
        path: `/1bhk/${slug}`,
    };
}

export function build1RkSEO(stats?: BhkLocalitySeoStats | null): PageSEOInput {
    const count = typeof stats?.count === 'number' && stats.count > 0 ? stats.count : null;
    const minPrice = typeof stats?.minPrice === 'number' && stats.minPrice > 0 ? stats.minPrice : null;
    const formattedMin = minPrice != null ? `₹${minPrice.toLocaleString('en-IN')}` : null;

    const titleCandidates: string[] = [];
    if (count != null && formattedMin != null) {
        titleCandidates.push(`1RK Flats for Rent in Bangalore – ${count} from ${formattedMin}`);
        titleCandidates.push(`1RK for Rent in Bangalore – ${count} from ${formattedMin}`);
    } else if (count != null) {
        titleCandidates.push(`1RK Flats for Rent in Bangalore – ${count} Verified`);
    }
    titleCandidates.push('1RK Flats for Rent in Bangalore | Verified Rooms');
    const title = titleCandidates.find((t) => t.length <= TITLE_MAX) ?? titleCandidates[titleCandidates.length - 1];

    const noun = count === 1 ? 'flat' : 'flats';
    const descCandidates: string[] = [];
    if (count != null && formattedMin != null) {
        descCandidates.push(
            `Browse ${count} verified 1RK ${noun} & studio rooms for rent in Bangalore from ${formattedMin}/mo across top IT corridors. Real photos & zero brokerage.`
        );
        descCandidates.push(
            `Browse ${count} verified 1RK ${noun} for rent in Bangalore from ${formattedMin}/mo. Real photos, transparent monthly rent, and zero brokerage.`
        );
    } else {
        descCandidates.push(
            'Browse verified 1RK flats & studio rooms for rent in Bangalore across major IT corridors. Real photos, transparent monthly rent, and zero brokerage.'
        );
    }
    const description =
        descCandidates.find((d) => d.length <= DESCRIPTION_MAX) ??
        descCandidates[descCandidates.length - 1];

    return {
        title,
        description,
        keywords: '1rk for rent in bangalore, 1rk flats in bangalore, 1 rk for rent bangalore, studio room for rent bangalore',
        path: '/1rk-for-rent',
    };
}

export function build1RkLocalitySEO(
    localityName: string,
    slug: string,
    stats?: BhkLocalitySeoStats | null,
): PageSEOInput {
    const { title, description } = buildBhkLocalityTitleAndDescription('1 RK', localityName, stats);
    return {
        title,
        description,
        keywords: `1rk for rent in ${localityName.toLowerCase()}, 1 rk in ${localityName.toLowerCase()}, 1rk flats in ${localityName.toLowerCase()}, 1 rk studio room in ${localityName.toLowerCase()}`,
        path: `/1rk/${slug}`,
    };
}

export function build2BhkSEO(): PageSEOInput {
    return {
        title: '2 BHK for Rent in Bangalore — Verified Flats & Apartments | MakeMyStay',
        description:
            'Browse verified 2 BHK flats for rent in Bangalore. Real photos, transparent rent, zero brokerage. Compare furnished & semi-furnished 2 BHK apartments across Koramangala, Whitefield, HSR Layout & Indiranagar on MakeMyStay.ai.',
        keywords: '2 bhk for rent in bangalore, 2 bhk flat for rent bangalore, 2bhk apartment bangalore, furnished 2bhk bangalore',
        path: '/2bhk',
    };
}

export function build2BhkLocalitySEO(
    localityName: string,
    slug: string,
    stats?: BhkLocalitySeoStats | null,
): PageSEOInput {
    const { title, description } = buildBhkLocalityTitleAndDescription('2 BHK', localityName, stats);
    return {
        title,
        description,
        keywords: `2 bhk for rent in ${localityName.toLowerCase()}, 2 bhk in ${localityName.toLowerCase()}, 2 bhk flats in ${localityName.toLowerCase()}, 2 bhk apartments in ${localityName.toLowerCase()}`,
        path: `/2bhk/${slug}`,
    };
}

export function build3BhkLocalitySEO(localityName: string, slug: string): PageSEOInput {
    return {
        title: `3 BHK for Rent in ${localityName} Bangalore | Verified Flats — MakeMyStay`,
        description: `Find verified 3 BHK flats for rent in ${localityName}, Bangalore. Real photos, transparent rent, zero brokerage. Spacious 3 BHK apartments in ${localityName} for families and professionals — book an instant site visit.`,
        keywords: `3 bhk for rent in ${localityName.toLowerCase()}, 3 bhk in ${localityName.toLowerCase()}, 3bhk flat for rent ${localityName.toLowerCase()}, flat for rent in ${localityName.toLowerCase()} bangalore`,
        path: `/3bhk/${slug}`,
    };
}

export function buildApartmentForRentSEO(): PageSEOInput {
    return {
        title: 'Apartment for Rent in Bangalore | Verified 1BHK, 2BHK & 3BHK Apartments',
        description:
            'Find verified apartment for rent in Bangalore across gated communities and prime IT corridors. Real photos, transparent rent, and instant visit booking.',
        keywords: 'apartment for rent, apartment for rent in bangalore, flat for rent, 1bhk for rent, 2bhk for rent',
        path: '/apartment-for-rent',
    };
}

export function buildServiceApartmentForRentSEO(): PageSEOInput {
    return {
        title: 'Service Apartment for Rent in Bangalore | Fully Furnished Serviced Stays',
        description:
            'Book a verified service apartment for rent in Bangalore with WiFi, housekeeping, kitchen, and flexible monthly stays near major tech parks.',
        keywords: 'service apartment for rent, serviced apartment bangalore, furnished apartment for rent, corporate stay bangalore',
        path: '/service-apartment-for-rent',
    };
}

export function buildPrivacyPageSEO(): PageSEOInput {
    return {
        title: 'Privacy Policy',
        description: 'How MakeMyStay Realty collects, uses, and protects your personal information on makemystay.ai.',
        path: '/privacy',
    };
}

export function buildTermsPageSEO(): PageSEOInput {
    return {
        title: 'Terms and Conditions',
        description: 'Terms governing use of makemystay.ai and MakeMyStay Realty rental services in Bangalore.',
        path: '/terms',
    };
}

export function buildRefundPolicyPageSEO(): PageSEOInput {
    return {
        title: 'Refund & Cancellation Policy',
        description: 'Refund and cancellation terms for payments made on makemystay.ai operated by MakeMyStay Realty.',
        path: '/refund-policy',
    };
}

/** Thin / utility routes — do not index. */
export function buildNoindexUtilitySEO(title: string, path: string): PageSEOInput {
    return { title, description: `${SITE_NAME} — ${title}`, path, noindex: true };
}

/** Meta for `/faq` (Help Center). */
export function buildFaqPageSEO(): PageSEOInput {
    return {
        title: 'FAQ — PG, rentals, buying & plots',
        description:
            'Answers about MakeMyStay: PG and rental bookings, documents, deposits, payments, refunds, legal terms, and listing your property in Bangalore.',
        path: '/faq',
    };
}

export function buildResearchPageSEO(): PageSEOInput {
    return {
        title: 'Bangalore PG research, rent index & coliving insights',
        description:
            'MakeMyStay.ai research on Bangalore PG rent, coliving demand, locality trends, tech park corridors, and tenant search behaviour.',
        path: '/research',
    };
}

export function buildReportsPageSEO(): PageSEOInput {
    return {
        title: 'Bangalore PG Rent Index — monthly reports',
        description:
            'Monthly MakeMyStay.ai reports tracking average PG rent, demand corridors, coliving trends, and Bangalore locality-level rental signals.',
        path: '/reports',
    };
}

export function buildStatisticsPageSEO(): PageSEOInput {
    return {
        title: 'Bangalore PG statistics by locality',
        description:
            'Structured Bangalore PG statistics: average rent bands, demand signals, nearby drivers, and audience segments by locality.',
        path: '/statistics',
    };
}

/** Readable phrase from `/pg/:slug` param (strips leading numeric id if present). */
export function humanizePropertySlugParam(slugParam: string | undefined): string {
    if (!slugParam?.trim()) return 'Listing';
    const s = slugParam.trim();
    const rest = /^\d+-(.+)$/.test(s) ? s.replace(/^\d+-/, '') : s;
    if (!rest) return 'Listing';
    return rest
        .split('-')
        .filter(Boolean)
        .map((w) => w.slice(0, 1).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
}

/** Loading state on property PDP so the document does not keep the shell title. */
export function interimPropertyDetailSeo(slugParam: string | undefined, pathname: string): PageSEOInput {
    const label = humanizePropertySlugParam(slugParam);
    return {
        title: `${label} — property listing`,
        description: `Photos, rent, amenities, and visit booking for this listing in Bangalore on ${SITE_NAME}.`,
        path: canonicalPath(pathname.split('?')[0]),
    };
}

/** Error / not-found PDP: noindex and distinct title from live listings. */
export function propertyErrorSeo(pathname: string): PageSEOInput {
    return {
        title: 'Property not found',
        description: `This listing may have moved or been removed. Browse verified PG and rentals on ${SITE_NAME}.`,
        path: canonicalPath(pathname.split('?')[0]),
        noindex: true,
    };
}

/** Removed or fully booked listing — keep URL, noindex, suggest nearby hubs. */
export function propertyUnavailableSeo(pathname: string, localityLabel?: string): PageSEOInput {
    const area = localityLabel?.trim() ? ` in ${localityLabel}` : '';
    return {
        title: 'Property no longer available',
        description: `This listing${area} is no longer available on ${SITE_NAME}. Explore similar PG and coliving stays nearby.`,
        path: canonicalPath(pathname.split('?')[0]),
        noindex: true,
    };
}

export interface ListingsPageSeoInput {
    pathname: string;
    pageTitle: string;
    pageSubtitle: string;
    category: 'all' | 'pg' | 'rent' | 'buy' | 'plot';
    /** `locationFilter` from listings UI (`all` or city name). */
    cityLabel: string;
    totalCount?: number;
    /** Crawlable pagination (1-based). Page 1 omitted from canonical. */
    listingPage?: number;
    noindex?: boolean;
}

/** Listings index routes (`/pg`, `/rent`, `/properties`, …) + optional `?page=` crawl depth. */
export function isValidListingPageParam(raw: string | null | undefined): boolean {
    if (raw === null || raw === undefined || raw === '') return true;
    if (!/^\d+$/.test(raw.trim())) return false;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n >= 1 && n <= 100;
}

export function listingsPageSeo(input: ListingsPageSeoInput): PageSEOInput {
    const pathOnly = canonicalPath(input.pathname.split('?')[0]);
    const city = input.cityLabel === 'all' ? 'Bangalore' : input.cityLabel;
    const n = input.totalCount;
    const countBit = typeof n === 'number' && n > 0 ? `${n.toLocaleString()} ` : '';
    const categoryPhrase =
        input.category === 'all'
            ? 'PG, rent & sale'
            : input.category === 'pg'
              ? 'PG'
              : input.category === 'rent'
                ? 'rental'
                : input.category === 'buy'
                  ? 'sale'
                  : 'plot & land';
    const lp = input.listingPage && input.listingPage > 1 ? input.listingPage : undefined;
    const titleBase = `${input.pageTitle} — ${city}`;
    const title = lp ? `${titleBase} — Page ${lp}` : titleBase;
    const description = `${input.pageSubtitle} Explore ${countBit}verified ${categoryPhrase} listings in ${city}. Transparent pricing and expert support on ${SITE_NAME}.`;
    const path = lp ? `${pathOnly}?page=${lp}` : pathOnly;
    return {
        title,
        description,
        path,
        noindex: input.noindex,
    };
}
