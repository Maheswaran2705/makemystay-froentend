/**
 * Homepage "new launch" spotlight — Urban Rio (Kasavanahalli).
 * Matched by id/slug/title from API; fetched by id if not in the current list.
 */
export const FEATURED_LAUNCH = {
    propertyId: 470,
    listingType: 'rent' as const,
    slug: 'urban-rio',
    titleIncludes: 'urban rio',
    locationIncludes: 'kasavanahalli',
    badge: 'New launch',
    headlineLead: 'Urban Rio, Designed for',
    headlineAccent: 'You.',
    subheadline: 'Premium 1RK living in Kasavanahalli, Bangalore — now on MakeMyStay.',
    bullets: ['Move-in ready', 'Verified listing', 'Zero brokerage'] as const,
    priceFromLabel: 'From ₹20,000 /mo',
    socialProof: {
        label: 'Happy Tenants',
    },
} as const;

/**
 * Listings page featured banner spotlight — Olivo Coliving PG (Kadubeesanahalli).
 * Pinned as the first slide in FeaturedPromoBanner on Bangalore & PG listings pages.
 */
export const FEATURED_LISTINGS_BANNER = {
    propertyId: 457,
    slug: 'olivo-coliving-pg',
    titleIncludes: 'olivo coliving',
} as const;
