/**
 * Cleans backend-generated listing narratives (`seo_about`, long descriptions) before they are shown
 * to renters or put into JSON-LD.
 *
 * Some generated copy talks about SEO and keywords directly ("From an SEO and discovery perspective…",
 * "Typical PG searches combine keywords such as…") or dumps raw amenity keys (ro_water, bed_pillow).
 * That text is written for search engines, not people, and risks being treated as spam,
 * so those paragraphs / sentences are removed here.
 */

const SEO_META_PATTERNS: RegExp[] = [
    /\bSEO\b/i,
    /search engines?/i,
    /\bkeywords?\b/i,
    /discovery perspective/i,
    /this (page|listing page|guide) (is written|includes|is presented|answers)/i,
    /\bsearch(es)? (intent|queries)\b/i,
    /answer those intents/i,
    /generic filler/i,
    /long-form guide/i,
    /structured fields so you can/i,
    /Renters researching .+ often compare/i,
];

/** Paragraphs that only restate the amenity list (shown in its own section already). */
const AMENITY_DUMP = /^(Amenities called out|Additional on-site amenities)/i;

function cleanSentenceLevel(paragraph: string): string {
    const sentences = paragraph.split(/(?<=[.!?])\s+(?=[A-Z"“])/);
    return sentences
        .filter((s) => !SEO_META_PATTERNS.some((re) => re.test(s)))
        .filter((s) => !AMENITY_DUMP.test(s.trim()))
        .join(' ')
        .trim();
}

export function cleanListingNarrative(text: string | null | undefined): string {
    if (!text) return '';
    const paragraphs = String(text)
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    const kept = paragraphs
        .map((p) => (/^#{1,6}\s/.test(p) ? p : cleanSentenceLevel(p)))
        .filter((p) => p.length > 0)
        // Any remaining raw snake_case amenity keys → readable words.
        .map((p) => p.replace(/\b([a-z]+)_([a-z_]+)\b/g, (m) => m.replace(/_/g, ' ')));

    // Drop headings that lost all their content.
    const result: string[] = [];
    for (let i = 0; i < kept.length; i++) {
        const isHeading = /^#{1,6}\s/.test(kept[i]) && !kept[i].includes('\n');
        const nextIsHeading = i + 1 >= kept.length || /^#{1,6}\s/.test(kept[i + 1]);
        if (isHeading && nextIsHeading) continue;
        result.push(kept[i]);
    }
    return result.join('\n\n').trim();
}
