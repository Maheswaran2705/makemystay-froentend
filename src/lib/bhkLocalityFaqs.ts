import type { FaqItem } from '@/lib/schema';

export interface BhkLocalityFaqContext {
    techParks?: string[];
    operationalMetro?: string[];
    upcomingMetro?: string[];
    hospitals?: string[];
}

function buildLocalitySuitabilitySentence(
    name: string,
    bhkLabel: '1 BHK' | '2 BHK' | '1 RK',
    audience: string,
    context?: BhkLocalityFaqContext,
): string {
    const parts: string[] = [];
    if (context?.techParks?.length) {
        parts.push(`convenient access to major employment hubs such as ${context.techParks.slice(0, 2).join(' and ')}`);
    }
    if (context?.operationalMetro?.length) {
        parts.push(`operational Namma Metro connectivity via ${context.operationalMetro.slice(0, 2).join(' and ')}`);
    } else if (context?.upcomingMetro?.length) {
        parts.push(`road and BMTC connectivity, with upcoming Namma Metro stations (${context.upcomingMetro[0]}) currently under construction`);
    } else {
        parts.push('access to arterial roads, BMTC bus routes, supermarkets, and daily essentials');
    }
    if (context?.hospitals?.length) {
        parts.push(`nearby healthcare including ${context.hospitals[0]}`);
    }
    const detail = parts.length ? ` It offers ${parts.join(', ')}.` : '';
    return `${name} is a popular Bangalore neighbourhood for ${audience} looking for ${bhkLabel} flats and ${bhkLabel} apartments.${detail} MakeMyStay verifies listings with real photos so you can compare options clearly before visiting.`;
}

/** Generates rich, keyword-dense FAQs for 1BHK locality pages. */
export function build1BhkLocalityFaqs(
    name: string,
    rentRange?: string,
    context?: BhkLocalityFaqContext,
): FaqItem[] {
    const cleanRange = rentRange?.trim();
    const rentAnswer = cleanRange
        ? `Active verified 1 BHK flats for rent in ${name} on MakeMyStay ${cleanRange.includes('–') || cleanRange.includes('-') ? `currently range from ${cleanRange}` : `are currently listed at ${cleanRange}`} per month depending on furnishing, floor, and amenities. Furnished 1 BHKs with AC typically cost more, while semi-furnished options are more budget-friendly. MakeMyStay lists verified 1 BHK flats in ${name} with transparent pricing and no hidden charges.`
        : `1 BHK flat rent in ${name} depends on furnishing level, floor, society amenities, and exact location. Currently there are no active verified 1 BHK listings with published rent in ${name} on MakeMyStay — check nearby Bangalore localities or browse all verified rentals in ${name}.`;
    return [
        {
            question: `What is the rent for 1 BHK flat in ${name}?`,
            answer: rentAnswer,
        },
        {
            question: `Are there furnished 1 BHK flats for rent in ${name}?`,
            answer: `Furnished and semi-furnished 1 BHK flats and apartments in ${name} vary by active availability. Furnished flats typically include essentials such as a bed, wardrobe, and appliances — check each individual MakeMyStay listing for exact furnishing inclusions before scheduling a visit.`,
        },
        {
            question: `Is ${name} a good area for renting a 1 BHK?`,
            answer: buildLocalitySuitabilitySentence(name, '1 BHK', 'working professionals, singles, and couples', context),
        },
        {
            question: `What is included in a 1 BHK flat?`,
            answer: `A 1 BHK flat includes one bedroom, one hall (living room), and one kitchen. Many 1 BHK flats in ${name} also have a bathroom, a balcony, and sometimes a separate study or storage area. MakeMyStay listings specify exact furnishing details so you know what is included before visiting.`,
        },
        {
            question: `How do I book a site visit for 1 BHK in ${name} on MakeMyStay?`,
            answer: `You can book an instant site visit directly through MakeMyStay. Browse verified 1 BHK listings in ${name}, select a flat you like, and click "Book Visit." A MakeMyStay agent will confirm the visit time and accompany you — zero brokerage, zero pressure.`,
        },
        {
            question: `What is the difference between a 1 BHK and 1 RK flat?`,
            answer: `A 1 BHK (1 Bedroom Hall Kitchen) has a separate bedroom with a closed wall, while a 1 RK (1 Room Kitchen) is a single open room with a small kitchen area and no separate bedroom. 1 BHKs offer more privacy and space. If you are a couple or need dedicated sleeping space, a 1 BHK is the better choice.`,
        },
        {
            question: `Is zero brokerage available for 1 BHK flats in ${name}?`,
            answer: `Yes. MakeMyStay charges zero brokerage to tenants. You pay no agent fee or commission. The only cost is the monthly rent and security deposit agreed directly with the owner. All 1 BHK listings in ${name} on MakeMyStay follow this no-brokerage policy.`,
        },
        {
            question: `What is the security deposit for 1 BHK flats in ${name}?`,
            answer: `Security deposits for 1 BHK flats in ${name} are typically 2 to 3 months of rent. Some premium furnished flats may ask for up to 5 months. MakeMyStay listings clearly mention the deposit amount upfront so there are no surprises.`,
        },
    ];
}

/** Generates rich FAQs for 3BHK locality pages. */
export function build3BhkLocalityFaqs(name: string, rentRange?: string): FaqItem[] {
    const range = rentRange ?? '₹22,000 - ₹65,000';
    return [
        {
            question: `What is the rent for 3 BHK flat in ${name}?`,
            answer: `3 BHK flats for rent in ${name} typically range from ${range} per month. Rent depends on furnishing level, society amenities, floor, and proximity to metro or IT corridors. MakeMyStay lists verified 3 BHK flats in ${name} with real photos and transparent pricing — no hidden charges.`,
        },
        {
            question: `Are there spacious 3 BHK flats for families in ${name}?`,
            answer: `Yes. ${name} has gated societies and apartment complexes offering spacious 3 BHK flats ideal for larger families. These homes typically feature 3 bedrooms, a living room, a kitchen, and 2–3 bathrooms. MakeMyStay verifies each listing with real photos so families see exactly what they are renting.`,
        },
        {
            question: `Is ${name} a good location for renting a 3 BHK?`,
            answer: `${name} is a well-connected Bangalore locality with schools, hospitals, supermarkets, and parks accessible nearby. 3 BHK flats in ${name} suit larger families, executives, or professionals sharing a home. MakeMyStay helps you find verified options with zero brokerage and instant site visits.`,
        },
        {
            question: `What amenities do 3 BHK flats in ${name} typically include?`,
            answer: `3 BHK flats in ${name} in gated societies commonly include covered parking for two cars, 24-hour security, power backup, lift, and a clubhouse. Premium flats also offer a gym, swimming pool, and landscaped gardens. MakeMyStay listings detail all amenities clearly before you book a visit.`,
        },
        {
            question: `How much is the security deposit for a 3 BHK in ${name}?`,
            answer: `Security deposits for 3 BHK flats in ${name} are typically 2 to 3 months of rent. Fully furnished or premium 3 BHKs may ask for up to 5 months. MakeMyStay listings always state the exact deposit upfront so there are no surprises at the time of agreement.`,
        },
        {
            question: `Is zero brokerage available for 3 BHK flats in ${name}?`,
            answer: `Yes. MakeMyStay charges zero brokerage to tenants searching for 3 BHK flats in ${name}. You pay no agent commission — only the rent and security deposit agreed directly with the owner. All 3 BHK listings on MakeMyStay follow this transparent, no-brokerage policy.`,
        },
        {
            question: `Can two families or roommates share a 3 BHK in ${name}?`,
            answer: `Yes. A 3 BHK flat in ${name} is a popular choice for roommates or two working professionals splitting rent. With three separate bedrooms, everyone gets privacy. MakeMyStay lists 3 BHK flats with detailed room photos so you can assess the layout before visiting.`,
        },
    ];
}

/** Generates rich FAQs for 2BHK locality pages. */
export function build2BhkLocalityFaqs(
    name: string,
    rentRange?: string,
    context?: BhkLocalityFaqContext,
): FaqItem[] {
    const cleanRange = rentRange?.trim();
    const rentAnswer = cleanRange
        ? `Active verified 2 BHK flats for rent in ${name} on MakeMyStay ${cleanRange.includes('–') || cleanRange.includes('-') ? `currently range from ${cleanRange}` : `are currently listed at ${cleanRange}`} per month. Rent varies based on furnishing (fully furnished, semi-furnished, or unfurnished), floor level, society amenities, and proximity to transit or IT parks. MakeMyStay shows verified 2 BHK listings in ${name} with real photos and transparent pricing.`
        : `2 BHK flat rent in ${name} varies based on furnishing (fully furnished, semi-furnished, or unfurnished), floor level, society amenities, and exact location. Currently there are no active verified 2 BHK listings with published rent in ${name} on MakeMyStay — check nearby Bangalore localities or browse all verified rentals in ${name}.`;
    return [
        {
            question: `What is the rent for 2 BHK flat in ${name}?`,
            answer: rentAnswer,
        },
        {
            question: `Are there family-friendly 2 BHK flats in ${name}?`,
            answer: `2 BHK flats and apartments in ${name} include independent homes and residential society options suitable for families and roommates. Check each MakeMyStay listing for verified photos, parking, lift, and security details before booking a visit.`,
        },
        {
            question: `Is ${name} good for families renting a 2 BHK?`,
            answer: buildLocalitySuitabilitySentence(name, '2 BHK', 'families and roommates', context),
        },
        {
            question: `What amenities do 2 BHK flats in ${name} typically have?`,
            answer: `Most 2 BHK flats in ${name} in gated societies include covered parking, 24-hour security, power backup, and a lift. Premium flats also offer a gym, swimming pool, and clubhouse. MakeMyStay listings detail all amenities so you can compare and choose the right 2 BHK for your needs.`,
        },
        {
            question: `How much is the security deposit for a 2 BHK in ${name}?`,
            answer: `Security deposits for 2 BHK flats in ${name} are typically 2 to 3 months of rent for most apartments. Some premium or fully furnished 2 BHKs may require up to 5 months. MakeMyStay listings always state the deposit clearly before you book a site visit.`,
        },
        {
            question: `Is zero brokerage available for 2 BHK flats in ${name}?`,
            answer: `Yes. MakeMyStay charges zero brokerage to tenants looking for 2 BHK flats in ${name}. No agent commission is charged. You negotiate directly with the owner and pay only the rent and deposit agreed in the rental agreement.`,
        },
    ];
}

/** Generates accurate, locality-specific FAQs for `/1rk/[slug]` pages. */
export function build1RkLocalityFaqs(
    name: string,
    rentRange?: string,
    context?: BhkLocalityFaqContext,
): FaqItem[] {
    const cleanRange = rentRange?.trim();
    const rentAnswer = cleanRange
        ? `Active verified 1 RK flats for rent in ${name} on MakeMyStay ${cleanRange.includes('–') || cleanRange.includes('-') ? `currently range from ${cleanRange}` : `are currently listed at ${cleanRange}`} per month depending on furnishing, floor, and amenities. Check each MakeMyStay listing for exact monthly rent, deposit, and verified photos.`
        : `1 RK flat rent in ${name} depends on furnishing level, floor, building amenities, and exact location. Currently there are no active verified 1 RK listings with published rent in ${name} on MakeMyStay — browse all verified 1 RK flats across Bangalore or check nearby localities.`;
    return [
        {
            question: `What is the rent for a 1 RK flat in ${name}?`,
            answer: rentAnswer,
        },
        {
            question: `What is included in a 1 RK flat in ${name}?`,
            answer: `A 1 RK (1 Room Kitchen) flat typically consists of a single multi-purpose living/sleeping room, a compact kitchen area, and a private bathroom. Exact furnishing such as bed, wardrobe, geyser, or Wi-Fi varies by listing — review each verified MakeMyStay property page before booking a visit.`,
        },
        {
            question: `Is ${name} a good area for renting a 1 RK?`,
            answer: buildLocalitySuitabilitySentence(name, '1 RK', 'working professionals, students, and solo tenants', context),
        },
        {
            question: `What is the difference between a 1 RK and a 1 BHK in ${name}?`,
            answer: `A 1 RK combines the bedroom and living space into one room with a separate kitchen area, making it more compact and generally more budget-friendly. A 1 BHK provides a separate closed bedroom in addition to a hall and kitchen.`,
        },
        {
            question: `Is zero brokerage available for 1 RK flats in ${name}?`,
            answer: `Yes. MakeMyStay charges zero brokerage to tenants searching for 1 RK flats in ${name}. You pay no agent commission — only the monthly rent and security deposit agreed directly with the owner.`,
        },
        {
            question: `How do I book a site visit for a 1 RK in ${name} on MakeMyStay?`,
            answer: `Select any verified 1 RK listing in ${name} on MakeMyStay, review the real photos and rent details, and click "Book Visit." A MakeMyStay coordinator will confirm your slot and help you visit the flat with zero brokerage.`,
        },
    ];
}

/** Generates accurate, live-data-backed FAQs for the Bangalore `/1rk-for-rent` hub page. */
export function build1RkBangaloreFaqs(
    rentRange?: string,
    activeLocalityNames?: string[],
): FaqItem[] {
    const cleanRange = rentRange?.trim();
    const rentAnswer = cleanRange
        ? `Active verified 1 RK flats for rent in Bangalore on MakeMyStay ${cleanRange.includes('–') || cleanRange.includes('-') ? `currently range from ${cleanRange}` : `are currently listed at ${cleanRange}`} per month depending on locality, furnishing, and building amenities. Each listing displays transparent pricing with real photos and zero brokerage.`
        : `1 RK rent in Bangalore varies by locality, furnishing level, and proximity to major IT corridors. Browse individual verified listings on MakeMyStay for current monthly rent and deposit details.`;
    const localityAnswer =
        activeLocalityNames && activeLocalityNames.length > 0
            ? `Active verified 1 RK flats in Bangalore are currently available across localities including ${activeLocalityNames.slice(0, 6).join(', ')}. Availability updates live as properties are rented or newly verified.`
            : `Verified 1 RK flats in Bangalore are commonly available near major IT corridors and residential hubs such as Marathahalli, Whitefield, Bellandur, BTM Layout, and HSR Layout, depending on live availability.`;
    return [
        {
            question: 'What is the monthly rent for a 1 RK flat in Bangalore?',
            answer: rentAnswer,
        },
        {
            question: 'Which Bangalore localities currently have 1 RK flats available?',
            answer: localityAnswer,
        },
        {
            question: 'Who is a 1 RK flat in Bangalore best suited for?',
            answer: 'A 1 RK (1 Room Kitchen) flat is well-suited for solo working professionals, interns, and students who want an independent private room, attached bathroom, and dedicated kitchen space at a lower monthly rent than a 1 BHK.',
        },
        {
            question: 'What is the difference between a 1 RK flat and a PG in Bangalore?',
            answer: 'A 1 RK flat gives you an independent unit with a private kitchen and full privacy without PG curfews or shared-room rules, whereas a PG typically includes meals, housekeeping, and shared or single-room accommodation under house rules.',
        },
        {
            question: 'What is the typical security deposit for a 1 RK in Bangalore?',
            answer: 'Security deposits for 1 RK flats in Bangalore are typically 2 to 3 months of rent, though furnished properties may occasionally ask for more. MakeMyStay listings show the exact deposit upfront before you schedule a visit.',
        },
        {
            question: 'Does MakeMyStay charge brokerage for 1 RK flats in Bangalore?',
            answer: 'No. MakeMyStay charges zero brokerage to tenants. You pay only the monthly rent and security deposit agreed directly with the property owner.',
        },
    ];
}
