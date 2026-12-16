/**
 * Centralized, data-driven SEO 301 redirect and 410 Gone rules from the
 * 212-URL Google Search Console audit (branch: seo-212-final).
 *
 * All destinations listed here were live-verified:
 *   HTTP 200 | 0 hops | meta robots index,follow | self-canonical | in sitemap.xml | >0 listings
 *
 * Junk query parameters (e.g., ?_v=1, ?type=1RK, ?type=1BHK) are stripped on redirect
 * by middleware.ts (`targetUrl.search = ''`).
 */

export const SEO_212_REDIRECTS: Record<string, string> = {
    // --- STEP 3: APPROVE REDIRECT (38 URLs) ---
    // 20x broad /rent/(flat|apartment|furnished)/<area> -> /rent/<area>
    '/rent/furnished/indiranagar': '/rent/indiranagar',
    '/rent/apartment/hsr-layout': '/rent/hsr-layout',
    '/rent/apartment/whitefield': '/rent/whitefield',
    '/rent/furnished/btm': '/rent/btm',
    '/rent/apartment/bellandur': '/rent/bellandur',
    '/rent/furnished/marathahalli': '/rent/marathahalli',
    '/rent/flat/indiranagar': '/rent/indiranagar',
    '/rent/flat/hebbal': '/rent/hebbal',
    '/rent/apartment/electronic-city': '/rent/electronic-city',
    '/rent/furnished/electronic-city': '/rent/electronic-city',
    '/rent/apartment/indiranagar': '/rent/indiranagar',
    '/rent/flat/sarjapur-road': '/rent/sarjapur-road',
    '/rent/flat/marathahalli': '/rent/marathahalli',
    '/rent/flat/koramangala': '/rent/koramangala',
    '/rent/flat/btm': '/rent/btm',
    '/rent/apartment/marathahalli': '/rent/marathahalli',
    '/rent/furnished/hsr-layout': '/rent/hsr-layout',
    '/rent/furnished/whitefield': '/rent/whitefield',
    '/rent/furnished/bellandur': '/rent/bellandur',
    '/rent/flat/electronic-city': '/rent/electronic-city',

    // 3x city-level flat/apartment/service-apartment/2bhk fixes
    '/rent/2bhk/bangalore': '/2bhk',
    '/rent/apartment/bangalore': '/apartment-for-rent',
    '/rent/service-apartment/bangalore': '/service-apartment-for-rent',

    // 4x locality 1RK -> exact live /1rk/<area> (+ 1 KEEP /rent/1rk/koramangala -> /1rk-for-rent)
    '/rent/1rk/bellandur': '/1rk/bellandur',
    '/rent/1rk/whitefield': '/1rk/whitefield',
    '/rent/1rk/marathahalli': '/1rk/marathahalli',
    '/rent/1rk/hsr-layout': '/1rk/hsr-layout',
    '/rent/1rk/koramangala': '/1rk-for-rent',

    // 2x query-param noindex strips (middleware clears ?type=...)
    '/rent/1rk/bangalore': '/1rk-for-rent',
    '/rent/1bhk/koramangala': '/1bhk/koramangala',

    // 2x Kalyani Tech Park -> /pg/brookefield
    '/office/kalyani-tech-park': '/pg/brookefield',
    '/pg-near-kalyani-tech-park': '/pg/brookefield',

    // 1x Manyata space-variant -> /pg-near-manyata
    '/pg/manyata tech park': '/pg-near-manyata',
    '/pg/manyata%20tech%20park': '/pg-near-manyata',

    // 6x exact-property 2-hop chain flattenings -> single-hop 301
    '/buy/65-town-park-brooklyn-2bhk-electronic-city-bangalore': '/property/65-town-park-brooklyn-2bhk-electronic-city-bangalore',
    '/buy/65-town-park-brooklyn-2bhk-attibele-hosur-road-bangalore': '/property/65-town-park-brooklyn-2bhk-electronic-city-bangalore',
    '/buy/66-dream-garden-2bhk-nagavara-bangalore': '/property/66-dream-garden-2bhk-nagavara-bangalore',
    '/buy/66-dream-garden-2bhk-off-thanisandra-main-road-bangalore': '/property/66-dream-garden-2bhk-nagavara-bangalore',
    '/buy/67-godrej-woodscapes-3bhk-budigere-cross-old-madras-road-bangalore': '/property/67-godrej-woodscapes-3bhk-budigere-cross-old-madras-road-bangalore',
    '/plot/68-premium-residential-plot-upcoming-development-area-bangalore': '/property/68-premium-residential-plot-upcoming-development-area-bangalore',

    // --- STEP 4: REDIRECT (12 URLs) ---
    '/coliving-in-btm': '/pg/btm',
    '/coliving-in-koramangala': '/pg/koramangala',
    '/coliving-in-marathahalli': '/pg/marathahalli',
    '/coliving-in-mahadevapura': '/pg/mahadevapura',
    '/coliving-in-electronic-city': '/pg/electronic-city',
    '/properties/in/hafeezpet': '/pg/hafeezpet',
    '/properties/in/nanakramguda': '/pg/nanakramguda',
    '/pg-for-girls-in-ulsoor': '/pg-for-girls-in-halasuru',
    '/blog/1bhk-for-rent-bangalore-guide-2026': '/1bhk',
    '/property/your-shell-pg-koramangala': '/pg/koramangala',
    '/rent/298-ekta-homes-1-1bhk-chikkakannalli-bangalore': '/1bhk/sarjapur-road',

    // --- STEP 6: INVESTIGATE DECISIONS (10 verified 301s) ---
    '/pg-in-vijayanagar-under-15000': '/pg/bangalore',
    '/rent/2bhk/hebbal': '/2bhk',
    '/rent/2bhk/jp-nagar': '/2bhk',
    '/rent/2bhk/electronic-city': '/2bhk',
    '/rent/2bhk/koramangala': '/2bhk',
    '/rent/2bhk/indiranagar': '/2bhk',
    '/rent/2bhk/jayanagar': '/2bhk',
    '/rent/service-apartment/whitefield': '/service-apartment-for-rent',
    '/pg-for-boys-in-magadi-road': '/pg-for-boys',
    '/office/embassy-techvillage': '/pg-near-embassy-techvillage',
};

/**
 * Permanently retired / unsupported URLs returning HTTP 410 Gone
 * with `X-Robots-Tag: noindex, nofollow`.
 */
export const SEO_212_GONE_PATHS: Set<string> = new Set([
    // --- STEP 5: 9 retired 3BHK URLs (0 active 3BHK inventory) ---
    '/rent/364-ultra-luxury-hsr-penthouse-updated-3bhk-layout-bangalore',
    '/rent/365-ultra-luxury-hsr-penthouse-updated-3bhk-layout-bangalore',
    '/rent/366-ultra-luxury-hsr-penthouse-updated-3bhk-layout-bangalore',
    '/rent/367-ultra-luxury-hsr-penthouse-updated-3bhk-layout-bangalore',
    '/rent/3bhk/electronic-city',
    '/rent/3bhk/koramangala',
    '/rent/3bhk/whitefield',
    '/rent/3bhk/indiranagar',
    '/rent/3bhk/bangalore',

    // --- STEP 6: INVESTIGATE URLs decided as 410 ---
    '/properties/in/banaswadi',
    '/properties/in/hoodi',
    '/pg/cv raman nagar',
    '/pg/cv%20raman%20nagar',
    // Step 6 #11: /rent/jp-nagar failed global check (0 listings, noindex, not in sitemap) -> 410
    '/rent/flat/jp-nagar',

    // --- STEP 2: Duplicate / permanently unsupported empty locality pages ---
    '/pg-in-rt-nagar',
    '/pg-for-girls-in-viman-nagar',
]);
