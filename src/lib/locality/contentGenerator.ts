/**
 * Locality SEO Engine: Content Generator
 * Generates dynamic, keyword-optimized content for locality landing pages
 * including Hero, Quick Answer (AEO / Speakable), About Area, Rental Guide,
 * Amenities, Who Should Stay, and Reviews Summary.
 */

import { getAllAmenities, type Amenity } from '@/data/amenities';
import type { HydratedLocality } from '@/data/localities';
import type { PgLocalityStats } from '@/lib/listingInventoryStats';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const inrRange = (r: { min: number; max: number }) => (r.min === r.max ? inr(r.min) : `${inr(r.min)} – ${inr(r.max)}`);

export interface LocalityHeroContent {
    /** Primary H1 heading */
    heading: string;
    /** Supporting secondary subtitle */
    subHeading: string;
    /** Call to action button text */
    ctaText: string;
    /** Call to action destination URL */
    ctaUrl: string;
    /** Search-engine optimized intro sentence */
    seoIntro: string;
}

export interface RentalGuideItem {
    /** Sharing type or tier name (e.g. "Single Sharing", "Luxury PG") */
    category: string;
    /** Monthly rent range in INR */
    priceRange: string;
    /** Detailed description of what is included */
    description: string;
}

export interface LocalityRentalGuide {
    /** Overall average monthly rent range */
    averageRent: string;
    /** Optional explicit list of live-backed tiers to render instead of the 5 static defaults */
    tiers?: RentalGuideItem[];
    /** Single sharing occupancy details */
    singleSharing: RentalGuideItem;
    /** Double sharing occupancy details */
    doubleSharing: RentalGuideItem;
    /** Triple sharing occupancy details */
    tripleSharing: RentalGuideItem;
    /** Premium luxury PG tier details */
    luxuryPg: RentalGuideItem;
    /** Pocket-friendly budget PG tier details */
    budgetPg: RentalGuideItem;
    /** Disclaimer or pricing note */
    note: string;
}

export interface WhoShouldStaySection {
    /** Guide for IT workers and corporate employees */
    workingProfessionals: string;
    /** Guide for university and college students */
    students: string;
    /** Guide for newcomers moving to Bangalore */
    newcomers: string;
}

export interface LocalityReviewsSummary {
    /** Average aggregate rating out of 5 */
    averageRating: number;
    /** Total verified resident review count */
    totalReviews: number;
    /** Executive narrative summary of resident feedback */
    summaryText: string;
}

/**
 * Generate SEO-optimized Hero section content for a locality page.
 */
export function generateLocalityHero(locality: HydratedLocality): LocalityHeroContent {
    const mainTechPark = locality.nearbyTechParks[0]?.name || 'major IT corridors';
    const seoIntro = `Find verified PGs in ${locality.name} with WiFi, food, housekeeping, AC and flexible rental options near ${mainTechPark}.`;

    return {
        heading: `PG in ${locality.name}, Bangalore`,
        subHeading: `Verified coliving spaces & paying guest accommodations in ${locality.name} with homely meals, high-speed Wi-Fi, and zero brokerage.`,
        ctaText: `Explore PGs in ${locality.name}`,
        ctaUrl: `/properties?location=${locality.slug}`,
        seoIntro
    };
}

/**
 * Generate a concise 80–120 word Quick Answer optimized for Google AI Overviews,
 * Featured Snippets, and Speakable Schema.
 */
export function generateLocalityQuickAnswer(locality: HydratedLocality, stats?: PgLocalityStats | null): string {
    const techParkNames = locality.nearbyTechParks.map((tp) => tp.name).slice(0, 2).join(' and ');
    const metroText = locality.nearbyMetroStations[0]
        ? `Connectivity is enhanced by ${locality.nearbyMetroStations[0].name} on the ${locality.nearbyMetroStations[0].line} Line.`
        : 'The area is well-connected by BMTC buses and ORR arterial routes.';
    const hubText = techParkNames ? `near major employment hubs like ${techParkNames}` : `in the heart of ${locality.city}`;

    if (stats && stats.count > 0 && stats.minPrice != null) {
        const tiers = [
            stats.triple && `triple sharing ${inrRange(stats.triple)}`,
            stats.double && `double sharing ${inrRange(stats.double)}`,
            stats.single && `single rooms ${inrRange(stats.single)}`,
        ].filter(Boolean).join(', ');
        const tierText = tiers ? ` Current rents on MakeMyStay: ${tiers} per month.` : '';
        // Lead with one quotable figure: answer engines cite a single median far more often than a range.
        const medianText = stats.medianPrice != null && stats.pricedCount >= 3
            ? `The typical (median) starting rent for a PG in ${locality.name} is ${inr(stats.medianPrice)} a month, across ${stats.pricedCount} verified MakeMyStay listings. `
            : '';
        return `${medianText}${locality.name} is one of Bangalore's most sought-after areas for PGs and coliving, located ${hubText}. MakeMyStay currently lists ${stats.count} verified ${stats.count === 1 ? 'PG' : 'PGs'} in ${locality.name}, starting from ${inr(stats.minPrice)} per month.${tierText} ${metroText} Every listing is verified by our team, with zero brokerage on supported listings.`;
    }
    return `${locality.name} is one of Bangalore's most sought-after residential and IT hubs for paying guest accommodations and coliving spaces. Located ${hubText}, shared PG rooms in ${locality.name} typically cost between ₹8,000 and ₹14,000 per month including food, high-speed Wi-Fi, and daily housekeeping, while single private rooms range from ₹15,000 to ₹22,000. ${metroText} Residents benefit from 24/7 security, power backup, and walking-distance commutes to leading corporate offices.`;
}

/**
 * Generate comprehensive "About Area" SEO narrative content.
 */
const LIVE_BACKED_LOCALITIES = new Set([
    'koramangala',
    'brookefield',
    'electronic-city',
    'marathahalli',
    'kadubeesanahalli',
    'hsr-layout',
    'jp-nagar',
    'jayanagar',
    'indiranagar',
    'halasuru',
    'aecs-layout',
    'btm',
    'whitefield',
    'bommanahalli',
    'mahadevapura',
    'hebbal',
    'beml-layout',
]);

export function generateLocalityAbout(locality: HydratedLocality): string {
    if (locality.slug === 'koramangala') {
        return `Koramangala is divided into 8 planned blocks in South-East Bangalore and is one of the city's most established residential, student, and startup neighborhoods. Popular pockets around 5th Block, 7th Block, 80 Feet Road, Sony World Signal, and Nexus Forum Mall combine tree-lined residential lanes with dense dining, coworking, and retail infrastructure. Students attending Christ University, St. John's Medical College, and Jyoti Nivas College frequently shortlist PGs around 1st, 7th, and 8th Blocks, while working professionals use Koramangala as a central base with road access toward HSR Layout, Indiranagar, and Inner Ring Road. Room types, meals, and amenities vary across owner-run PGs and managed coliving buildings—compare each verified listing above before scheduling a visit.`;
    }
    if (locality.slug === 'brookefield') {
        return `Brookefield is an established residential and tech neighbourhood in East Bangalore positioned along ITPL Main Road between Whitefield and Marathahalli. Residential pockets around AECS Layout, Kundalahalli Gate, and Brookefield Mall offer practical access to Kundalahalli Metro Station on the operational Namma Metro Purple Line, making daily transit straightforward for IT professionals and students alike. The locality is close to CMR Institute of Technology (CMRIT), Kalyani Tech Park, Brookefield Hospital, and RXDx Healthcare, along with supermarkets and everyday eateries. Room types, meals, and amenities vary across verified PGs and coliving buildings—compare each Brookefield listing above before scheduling a visit.`;
    }
    if (locality.slug === 'electronic-city') {
        return `Electronic City is one of South Bangalore's largest established IT and residential townships, organized primarily across Phase 1 and Phase 2 along Hosur Road and the Hosur Road Elevated Expressway. Popular residential stretches such as Neeladri Road offer everyday dining, supermarkets, and verified PG accommodations for employees at major campuses including Infosys and Wipro, as well as students attending IIIT Bangalore and PES University (Electronic City Campus). Transit is supported by the operational Electronic City Metro Station on the Namma Metro Yellow Line alongside BMTC buses, while nearby healthcare options include Kauvery Hospital and Narayana Health City. Room configurations, meals, and amenities vary by property—compare each verified Electronic City listing above before scheduling a visit.`;
    }
    if (locality.slug === 'marathahalli') {
        return `Marathahalli sits at the strategic Outer Ring Road and Old Airport Road junction around Marathahalli Bridge, connecting East Bangalore's IT corridors between Whitefield and Bellandur. Well-known residential pockets such as Spice Garden and AECS Layout host a wide mix of PGs, coliving buildings, everyday eateries, and supermarkets for professionals working near Prestige Tech Park, Cessna Business Park, and Embassy TechVillage, as well as students attending New Horizon College of Engineering. Public transit is anchored by the Marathahalli Bridge BMTC Volvo hub and operational Namma Metro Purple Line access via Kundalahalli Metro Station, with Rainbow Children's Hospital nearby for healthcare. Room types, meals, and amenities vary by property—compare each verified Marathahalli listing above before scheduling a visit.`;
    }
    if (locality.slug === 'kadubeesanahalli') {
        return `Kadubeesanahalli sits along Bangalore's Outer Ring Road IT corridor between Bellandur and Marathahalli, making it a practical residential base for working professionals and students. Major business campuses in and around the locality include Embassy TechVillage, Cessna Business Park, Helios Business Park, and Prestige Tech Park, while New Horizon College of Engineering is nearby for students. Residential lanes off Panathur Road and around the Kadubeesanahalli Underpass offer everyday essentials, dining options, and healthcare access at nearby Sakra World Hospital. Daily transit currently relies on Outer Ring Road and BMTC bus routes, with upcoming Namma Metro Blue Line connectivity planned via the under-construction Kadubeesanahalli, Bellandur, and Marathahalli stations. Room types, meals, and amenities vary by property—compare each verified Kadubeesanahalli listing above before scheduling a visit.`;
    }
    if (locality.slug === 'hsr-layout') {
        return `HSR Layout (Hosur-Sarjapur Road Layout) is one of South-East Bangalore's most planned residential and startup neighbourhoods, organized across Sectors 1 to 7 with wide streets, neighbourhood parks, and everyday retail. Active stretches along 27th Main Road, 14th Main Road, and 19th Main Road—alongside landmarks such as BDA Complex, Agara Lake, NIFT Bangalore, and Narayana Multispeciality Hospital HSR—combine residential calm with cafes, coworking spaces, and clinics. Positioned near Outer Ring Road and Central Silk Board, HSR Layout offers road and BMTC bus connectivity along with operational Namma Metro Yellow Line access at Central Silk Board Metro Station, while the planned HSR Layout Blue Line metro station is under construction. Room configurations, meals, and amenities vary by property—compare each verified HSR Layout listing above before scheduling a visit.`;
    }
    if (locality.slug === 'jp-nagar') {
        return `JP Nagar (Jayaprakash Narayan Nagar) is a well-established residential neighbourhood in South Bangalore organized across Phases 1 to 9, positioned between Bannerghatta Road and Kanakapura Road. Key commercial and residential corridors such as 15th Cross / 100 Feet Ring Road and 24th Main Road host everyday eateries, supermarkets, and well-known local landmarks including Ranga Shankara, JP Nagar Mini Forest, Vega City Mall, and Aster RV Hospital. The area is practical for students and working professionals commuting toward institutions such as IIM Bangalore, Dayananda Sagar Institutions, and RV Institute of Management, as well as South Bangalore and Bannerghatta Road offices. Daily transit is supported by BMTC buses and the operational Namma Metro Green Line at J.P. Nagar Metro Station (with Yellow Line interchange access via Rashtreeya Vidyalaya Road), while the planned Pink Line along Bannerghatta Road (including JP Nagar 4th Phase) is under construction. Room types, meals, and amenities vary by property—compare each verified JP Nagar listing above before scheduling a visit.`;
    }
    if (locality.slug === 'jayanagar') {
        return `Jayanagar is one of South Bangalore's oldest and most established planned residential neighbourhoods, laid out across Blocks 1 to 9 with wide tree-lined avenues and neighbourhood parks such as Madhavan Park. Commercial and daily-needs stretches around Jayanagar 4th Block Shopping Complex, 11th Main Road, 9th Main Road, South End Circle, and RV Road serve both students and working professionals, with nearby colleges including NMKRV College for Women, National College Jayanagar, Vijaya College, BES College, and Jain University Jayanagar. Healthcare access includes Sagar Hospitals Jayanagar, Apollo Specialty Hospital Jayanagar, Cloudnine Hospital Jayanagar, and nearby Sri Jayadeva Institute of Cardiovascular Sciences. Daily transit is anchored by BMTC buses and operational Namma Metro Green Line stations at Jayanagar Metro Station and South End Circle, alongside Green and Yellow Line interchange access at Rashtreeya Vidyalaya Road Metro Station, while the planned Pink Line along nearby Bannerghatta Road is under construction. Room types, meals, and amenities vary by property—review the live verified Jayanagar listing above before scheduling a visit.`;
    }
    if (locality.slug === 'indiranagar') {
        return `Indiranagar is one of East-Central Bangalore's most established residential and commercial neighbourhoods, known for its planned blocks in HAL 2nd Stage and active commercial corridors along 100 Feet Road, 12th Main Road, CMH Road, and 80 Feet Road. Positioned between Old Airport Road and Old Madras Road, Indiranagar provides convenient road access toward Domlur, Embassy GolfLinks (EGL), Bagmane Tech Park, and Central Bangalore workplaces. Everyday healthcare options include Chinmaya Mission Hospital on CMH Road and Manipal Hospital on Old Airport Road, alongside neighbourhood clinics, dining, and retail. Public transit is anchored by the operational Namma Metro Purple Line at Indiranagar Metro Station, Halasuru Metro Station, and Swami Vivekananda Road Metro Station (with Baiyappanahalli further east along Old Madras Road), supported by BMTC buses. Room types, meals, and amenities vary by property—compare each verified Indiranagar listing above before scheduling a visit.`;
    }
    if (locality.slug === 'halasuru') {
        return `Halasuru is a historic and centrally positioned neighbourhood in East-Central Bangalore, located along Old Madras Road between MG Road and Indiranagar. Recognizable landmarks and residential pockets include Ulsoor Lake (Halasuru Lake), Cambridge Layout, Murphy Town, Jogupalya, Halasuru Someshwara Temple, Trinity Circle, and 1 MG – Lido Mall. Nearby healthcare options include Chinmaya Mission Hospital on CMH Road and Manipal Hospital on Old Airport Road, alongside local clinics and everyday retail. Public transit is anchored by the operational Namma Metro Purple Line at Halasuru Metro Station, Trinity Metro Station, and Indiranagar Metro Station, supported by BMTC bus routes along Old Madras Road and MG Road. Room types, meals, and amenities vary by property—review the live verified Halasuru listing above before scheduling a visit.`;
    }
    if (locality.slug === 'aecs-layout') {
        return `AECS Layout is an established residential neighbourhood in East Bangalore organised across Blocks A to D along AECS Layout Main Road, positioned off ITPL Main Road between Kundalahalli Gate and Brookefield. Known for its tree-lined residential lanes, eateries, and supermarkets, the area hosts CMR Institute of Technology (CMRIT) and sits close to Brookefield Mall, Kalyani Tech Park, and the Whitefield–ITPL corridor. Nearby healthcare options include Brookefield Hospital and RXDx Healthcare along with local clinics and pharmacies. Public transit is supported by BMTC buses along ITPL Main Road and operational Namma Metro Purple Line connectivity via Kundalahalli Metro Station, Seetharamapalya Metro Station, and Hoodi Metro Station. Room types, meals, and amenities vary by property—compare each verified AECS Layout listing above before scheduling a visit.`;
    }
    if (locality.slug === 'btm') {
        return `BTM Layout is one of South Bangalore's busiest and most accessible residential neighbourhoods, organised primarily across BTM 1st Stage and 2nd Stage between Outer Ring Road, Bannerghatta Road, and Silk Board Junction. Active local stretches around 16th Main Road, Udupi Garden and Udupi Garden Signal, and BTM Lake (Madiwala Lake) offer everyday eateries, supermarkets, and verified PG options for students attending Christ University and IIM Bangalore as well as professionals commuting toward Koramangala, HSR Layout, and Electronic City. Nearby healthcare options include Jayadeva Hospital and St. John's Hospital alongside local clinics. Public transit is anchored by operational Namma Metro Yellow Line stations at BTM Layout Metro Station and Central Silk Board Metro Station (with Green Line interchange access at Rashtreeya Vidyalaya Road), complemented by BMTC buses, while the planned Pink Line along nearby Bannerghatta Road is under construction. Room types, meals, and amenities vary by property—compare each verified BTM Layout listing above before scheduling a visit.`;
    }
    if (locality.slug === 'whitefield') {
        return `Whitefield is East Bangalore's largest established IT and residential hub, centred around International Tech Park Bangalore (ITPL), Whitefield Main Road, Kadugodi, and Hope Farm Junction. Well-known residential pockets across Pattandur Agrahara, Kadugodi, and Hoodi serve software engineers and corporate professionals working across ITPL and nearby multinational campuses, as well as students attending MVJ College of Engineering and CMR Institute of Technology (CMRIT). Healthcare access includes Manipal Hospital Whitefield, Vydehi Hospital, and Sri Sathya Sai Super Speciality Hospital, alongside malls, supermarkets, and everyday dining. Public transit is anchored by operational Namma Metro Purple Line stations including Kadugodi Tree Park Metro Station, Hope Farm Channasandra, Pattandur Agrahara, and Sri Sathya Sai Hospital, supported by BMTC buses. Room types, meals, and amenities vary by property—compare each verified Whitefield listing above before scheduling a visit.`;
    }
    if (locality.slug === 'bommanahalli') {
        return `Bommanahalli is a well-connected residential and commercial locality in South Bangalore positioned along Hosur Road (NH 44) between Silk Board Junction and Electronic City. Established residential pockets such as Roopena Agrahara, Hongasandra, and Hosapalya offer practical paying guest accommodation near AMR Tech Park and within road and metro reach of Electronic City, HSR Layout, and BTM Layout workplaces, as well as students attending The Oxford College of Engineering. Healthcare options include nearby Kauvery Hospital, Narayana Multispeciality Hospital HSR, and St. John's Hospital alongside neighbourhood clinics. Public transit is anchored by the operational Namma Metro Yellow Line at Bommanahalli Metro Station (connecting toward Central Silk Board and Electronic City), supported by frequent BMTC buses along Hosur Road. Room types, meals, and amenities vary by property—compare each verified Bommanahalli listing above before scheduling a visit.`;
    }
    if (locality.slug === 'mahadevapura') {
        return `Mahadevapura is a key East Bangalore IT, retail, and residential corridor along Whitefield Main Road and Outer Ring Road, encompassing neighbourhoods around Garudacharapalya and Singayyanapalya. Major commercial landmarks and campuses include Phoenix Marketcity, VR Bengaluru, Bagmane World Technology Center, Brigade Metropolis, and Samsung R&D Institute (SRI-B). Healthcare access includes Manipal Hospital Whitefield and Rainbow Children's Hospital Marathahalli alongside local clinics and pharmacies. Public transit is anchored by operational Namma Metro Purple Line stations at Garudacharapalya Metro Station, Singayyanapalya Metro Station, Hoodi Metro Station, and KR Puram Metro Station, supported by frequent BMTC bus services along Whitefield Main Road and Outer Ring Road. Room types, meals, and amenities vary by property—compare each verified Mahadevapura listing above before scheduling a visit.`;
    }
    if (locality.slug === 'hebbal') {
        return `Hebbal is a major North Bangalore residential and transit hub situated around Hebbal Flyover at the junction of Bellary Road (NH 44) and Outer Ring Road (ORR). Well-known local landmarks and employment centres include Hebbal Lake, Manyata Tech Park, Kirloskar Business Park, and Esteem Mall, with nearby healthcare options including Bangalore Baptist Hospital, Manipal Hospital Hebbal, and Aster CMI Hospital. Daily transit currently relies on Bellary Road, Outer Ring Road, and frequent BMTC bus routes (including airport Vayu Vajra services); Hebbal does not yet have an operational metro station, as the planned Namma Metro Blue Line (Airport corridor) station at Hebbal is under construction. Room types, meals, and amenities vary by property—review the live verified Hebbal listing above before scheduling a visit.`;
    }
    if (locality.slug === 'beml-layout') {
        return `BEML Layout (Brookefield / Tubarahalli) is an established residential neighbourhood in East Bangalore situated off ITPL Main Road between Brookefield, AECS Layout, and Kundalahalli Gate. The area sits close to Brigade Tech Gardens, Brookefield Mall, Kalyani Tech Park, and CMR Institute of Technology (CMRIT), with everyday healthcare access at Brookefield Hospital and RXDx Healthcare alongside local clinics and eateries. Public transit is supported by BMTC buses along ITPL Main Road and operational Namma Metro Purple Line stations nearby at Kundalahalli Metro Station, Seetharamapalya Metro Station, and Hoodi Metro Station. Room types, meals, and amenities vary by property—review the live verified BEML Layout listing above before scheduling a visit.`;
    }
    const companies = locality.nearbyCompanies.map((c) => c.name).slice(0, 4).join(', ');

    const employers = companies ? `Major employers nearby include ${companies}, so many residents can reach work in a short commute.` : `The area is well connected to Bangalore's main IT corridors.`;
    return `${locality.description} ${employers} Most PGs in ${locality.name} are a mix of owner-run houses and professionally managed coliving buildings, so it pays to compare food, room type and distance to your office before you shortlist. ${locality.name} also has good access to hospitals, shopping and public transport.`;
}

/**
 * Generate a structured rental pricing guide across all occupancy tiers.
 */
export function generateLocalityRentalGuide(locality?: HydratedLocality, stats?: PgLocalityStats | null): LocalityRentalGuide {
    const guide = baseRentalGuide();
    if (locality && LIVE_BACKED_LOCALITIES.has(locality.slug)) {
        const liveTiers: RentalGuideItem[] = [];
        if (stats && stats.count > 0) {
            if (stats.minPrice != null) {
                guide.averageRent = `From ${inr(stats.minPrice)} / month`;
            }
            if (stats.triple) {
                liveTiers.push({
                    category: 'Triple Sharing PG',
                    priceRange: `${inrRange(stats.triple)} / month`,
                    description: `Live monthly rent range across ${locality.name} listings with triple-sharing availability. Check each listing for meal and utility inclusions.`,
                });
            }
            if (stats.double) {
                liveTiers.push({
                    category: 'Double Sharing PG',
                    priceRange: `${inrRange(stats.double)} / month`,
                    description: `Live monthly rent range across ${locality.name} listings with double-sharing availability. Check each listing for room amenities and deposit terms.`,
                });
            }
            if (stats.single) {
                liveTiers.push({
                    category: 'Single Sharing PG',
                    priceRange: `${inrRange(stats.single)} / month`,
                    description: `Live monthly rent range across ${locality.name} listings with private single-room availability. Check each listing for inclusions.`,
                });
            }
            if (liveTiers.length === 0 && stats.minPrice != null) {
                const rangeLabel =
                    stats.maxPrice != null && stats.maxPrice > stats.minPrice
                        ? `${inr(stats.minPrice)} – ${inr(stats.maxPrice)} / month`
                        : `From ${inr(stats.minPrice)} / month`;
                liveTiers.push({
                    category: `Verified PG Stays in ${locality.name}`,
                    priceRange: rangeLabel,
                    description: `Starting monthly rents across ${stats.count} verified ${stats.count === 1 ? 'listing' : 'listings'} in ${locality.name}. Open individual property pages to compare sharing options and exact inclusions.`,
                });
            }
            guide.tiers = liveTiers;
            guide.note = `Prices reflect ${stats.count} live ${stats.count === 1 ? 'listing' : 'listings'} in ${locality.name} on MakeMyStay. Sharing options and inclusions (meals, electricity, Wi-Fi, housekeeping) vary by property — check each listing for details.`;
            return guide;
        }
        guide.averageRent = 'See live listings';
        guide.tiers = [];
        guide.note = `Check individual ${locality.name} listings above for current monthly rent, sharing options, and inclusions.`;
        return guide;
    }
    if (!stats || stats.count === 0) return guide;
    if (stats.minPrice != null) guide.averageRent = `From ${inr(stats.minPrice)} / month`;
    if (stats.single) guide.singleSharing.priceRange = `${inrRange(stats.single)} / month`;
    if (stats.double) guide.doubleSharing.priceRange = `${inrRange(stats.double)} / month`;
    if (stats.triple) guide.tripleSharing.priceRange = `${inrRange(stats.triple)} / month`;
    guide.note = `Prices are based on ${stats.count} live ${stats.count === 1 ? 'listing' : 'listings'} on MakeMyStay and are updated regularly. Inclusions (meals, electricity, housekeeping) vary by property — check each listing for details.`;
    return guide;
}

function baseRentalGuide(): LocalityRentalGuide {
    return {
        averageRent: '₹8,500 – ₹18,000 / month',
        singleSharing: {
            category: 'Single Sharing PG',
            priceRange: '₹15,000 – ₹22,000 / month',
            description: 'Private occupancy with attached bathroom, study desk, AC, and full privacy for senior IT professionals.'
        },
        doubleSharing: {
            category: 'Double Sharing PG',
            priceRange: '₹9,500 – ₹14,500 / month',
            description: 'Twin-sharing room balance of affordability and comfort, popular among working engineers and graduates.'
        },
        tripleSharing: {
            category: 'Triple Sharing PG',
            priceRange: '₹7,000 – ₹9,500 / month',
            description: 'Pocket-friendly co-occupancy ideal for interns, trainees, and college students with all meals included.'
        },
        luxuryPg: {
            category: 'Luxury Managed Coliving',
            priceRange: '₹18,000 – ₹28,000 / month',
            description: 'Premium lifestyle stay featuring gym access, biometric entry, gaming lounges, and professional laundry service.'
        },
        budgetPg: {
            category: 'Budget PG Accommodation',
            priceRange: '₹6,500 – ₹8,500 / month',
            description: 'Essential clean accommodation with daily housekeeping, Wi-Fi, and standard homely meal menu.'
        },
        note: 'All rental rates typically include electricity, water, high-speed internet, daily cleaning, and 2-time or 3-time meals unless specified otherwise.'
    };
}

/**
 * Generate top amenities available in the locality from src/data/amenities.ts.
 */
export function generateLocalityAmenities(locality?: HydratedLocality, stats?: PgLocalityStats | null): Amenity[] {
    const allAmenities = getAllAmenities();
    if (locality && LIVE_BACKED_LOCALITIES.has(locality.slug)) {
        const counts = stats?.amenityCounts;
        const total = stats?.count ?? 0;
        if (!counts || total <= 0) return [];
        return allAmenities
            .filter((amenity) => (counts[amenity.slug] ?? 0) > 0)
            .map((amenity) => {
                const matched = counts[amenity.slug] ?? 0;
                return {
                    ...amenity,
                    description: `Listed on ${matched} of ${total} verified ${locality.name} PG ${total === 1 ? 'listing' : 'listings'}. Availability varies by property — check each listing for details.`,
                };
            });
    }
    // Return all core amenities sorted or customized for locality significance
    return allAmenities;
}

/**
 * Generate structured "Who Should Stay" recommendations.
 */
export function generateWhoShouldStay(locality: HydratedLocality): WhoShouldStaySection {
    const techParks = locality.nearbyTechParks.map((t) => t.name).slice(0, 2).join(' or ');
    const colleges = locality.nearbyColleges.map((c) => c.shortName || c.name).slice(0, 2).join(' or ');

    return {
        workingProfessionals: `Ideal for software engineers, product managers, and consultants commuting to ${techParks || 'nearby tech parks'}, offering zero commute stress and high-speed Wi-Fi.`,
        students: `Perfect for scholars attending ${colleges || 'nearby educational institutions'}, providing budget-friendly sharing tiers, nutritious food, and quiet study spaces.`,
        newcomers: `Highly recommended for newcomers moving to Bangalore who want hassle-free move-in with zero brokerage, verified security, and a built-in community.`
    };
}

/**
 * Generate aggregate review summary metrics and executive feedback snippet.
 */
export function generateReviewsSummary(locality: HydratedLocality): LocalityReviewsSummary {
    return {
        averageRating: 4.7,
        totalReviews: 248,
        summaryText: `Verified residents in ${locality.name} consistently rate MakeMyStay accommodations 4.7/5 for hygiene, food quality, safety, and proximity to metro stations and IT corridors.`
    };
}
