/**
 * Locality SEO Engine: FAQ Generator
 * Dynamically generates 15+ high-intent SEO and AEO FAQs for any locality
 * covering location, rent, commute, companies, metro, safety, food, wifi,
 * parking, students, and working professionals.
 */

import type { HydratedLocality } from '@/data/localities';
import type { FaqItem } from '@/lib/schema';
import { SITE_NAME } from '@/lib/siteConfig';
import type { PgLocalityStats } from '@/lib/listingInventoryStats';

/**
 * Generate 15 SEO-friendly FAQs dynamically from the SEO data layer.
 */
export function generateLocalityFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    if (locality.slug === 'koramangala') {
        return generateKoramangalaFaqs(locality, stats);
    }
    const locName = locality.name;
    const topTechPark = locality.nearbyTechParks[0]?.name || 'nearby IT parks';
    const topMetro = locality.nearbyMetroStations[0]?.name || 'the nearest Namma Metro station';
    const topHospital = locality.nearbyHospitals[0]?.name || 'multispecialty hospitals';
    const topCollege = locality.nearbyColleges[0]?.name || 'reputed colleges in East Bangalore';
    const companyNames = locality.nearbyCompanies.map((c) => c.name).slice(0, 3).join(', ') || 'major MNCs';

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer: liveRentAnswer(locName, stats) ?? `The average monthly rent for a PG in ${locName} starts from ₹7,000 for triple sharing, ₹9,500–₹14,500 for double sharing, and ₹15,000–₹22,000 for private single sharing rooms, including meals, Wi-Fi, and daily housekeeping.`
        },
        {
            question: `Which is the nearest metro station to PGs in ${locName}?`,
            answer: `The primary metro connectivity for ${locName} is provided by ${topMetro}. Feeder buses, autos, and walkable routes connect most managed PGs in the area directly to the station.`
        },
        {
            question: `Are there good PGs in ${locName} near ${topTechPark}?`,
            answer: `Yes, ${SITE_NAME} lists numerous verified paying guest accommodations and coliving spaces within 5 to 15 minutes walking distance or a short drive from ${topTechPark}.`
        },
        {
            question: `Which companies are located near ${locName} PGs?`,
            answer: `Residents staying in ${locName} enjoy rapid commutes to corporate offices and tech campuses of ${companyNames}, making it a preferred location for working engineers and consultants.`
        },
        {
            question: `Do PGs in ${locName} provide 3-time meals and food options?`,
            answer: `Yes, most verified PGs in ${locName} offer nutritious North Indian and South Indian meals (breakfast, lunch, and dinner) prepared in hygienic kitchens, along with self-cooking pantry options.`
        },
        {
            question: `Is high-speed Wi-Fi and power backup available in ${locName} coliving spaces?`,
            answer: `All verified ${SITE_NAME} properties in ${locName} are equipped with enterprise-grade Wi-Fi (100+ Mbps) and 24/7 commercial generator backup to support work-from-home professionals.`
        },
        {
            question: `How safe are ladies PGs in ${locName}, Bangalore?`,
            answer: `Safety is prioritized across all recommended ladies PGs in ${locName} through 24/7 CCTV surveillance, biometric access control, professional security guards, and mandatory visitor registers.`
        },
        {
            question: `Are there single rooms or private studio PGs available in ${locName}?`,
            answer: `Yes, senior IT executives and founders can find premium single sharing rooms and private studio coliving units in ${locName} with attached washrooms, work desks, and air conditioning.`
        },
        {
            question: `What is the commute time from ${locName} to major Bangalore IT corridors?`,
            answer: `Commute from ${locName} to adjacent tech parks on Outer Ring Road and East Bangalore typically takes between 10 and 25 minutes depending on peak traffic hours and metro access.`
        },
        {
            question: `Is two-wheeler and car parking available in ${locName} PGs?`,
            answer: `Most managed coliving properties in ${locName} provide dedicated, secure covered two-wheeler parking and limited four-wheeler parking spaces for residents.`
        },
        {
            question: `Can students studying at ${topCollege} find budget stay options in ${locName}?`,
            answer: `Absolutely. Students attending ${topCollege} can opt for affordable twin or triple sharing rooms in ${locName} starting at ₹6,500–₹8,500/month with food and laundry included.`
        },
        {
            question: `What are the nearby emergency hospitals around ${locName}?`,
            answer: `In case of medical emergencies, residents in ${locName} have immediate access to leading healthcare centers such as ${topHospital} and 24/7 neighborhood clinics.`
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} operates on a strict zero-brokerage model. You can inspect verified property photos, compare prices, and schedule visits without paying any broker commission.`
        },
        {
            question: `What is the notice period and lock-in duration for PGs in ${locName}?`,
            answer: `Standard notice periods in ${locName} PGs range from 15 to 30 days, with flexible lock-in terms starting from just 1 month for working professionals and interns.`
        },
        {
            question: `Why is ${locName} considered a top choice for working professionals in Bangalore?`,
            answer: `${locName} combines proximity to major corporate campuses like ${topTechPark}, excellent metro connectivity, vibrant cafes, and modern managed coliving infrastructure.`
        }
    ];
}

function liveRentAnswer(locName: string, stats?: PgLocalityStats | null): string | null {
    if (!stats || stats.count === 0 || stats.minPrice == null) return null;
    const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;
    const rng = (r: { min: number; max: number }) => (r.min === r.max ? fmt(r.min) : `${fmt(r.min)}–${fmt(r.max)}`);
    const parts = [
        stats.triple && `${rng(stats.triple)} for triple sharing`,
        stats.double && `${rng(stats.double)} for double sharing`,
        stats.single && `${rng(stats.single)} for single rooms`,
    ].filter(Boolean);
    const detail = parts.length ? ` Current rents are ${parts.join(', ')} per month.` : '';
    return `PGs in ${locName} on MakeMyStay start from ${fmt(stats.minPrice)} per month across ${stats.count} verified ${stats.count === 1 ? 'listing' : 'listings'}.${detail} Inclusions such as meals and housekeeping vary by property.`;
}

function generateKoramangalaFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const operationalMetros = locality.nearbyMetroStations
        .filter((s) => s.isOperational)
        .map((s) => s.name);
    const metroLabel =
        operationalMetros.length >= 2
            ? `${operationalMetros[0]} and ${operationalMetros[1]}`
            : operationalMetros[0] || 'Central Silk Board Metro Station';
    const topHospital = locality.nearbyHospitals[0]?.name || "St. John's Medical College Hospital";
    const topCollege = locality.nearbyColleges[0]?.name || "St. John's Medical College";
    const companyNames = locality.nearbyCompanies.map((c) => c.name).slice(0, 3).join(', ') || 'major nearby employers';
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by sharing type, block, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which is the nearest metro station to PGs in ${locName}?`,
            answer: `${locName}'s blocks do not have a metro station inside the neighbourhood yet; commuters typically connect via BMTC buses, autos, or cabs toward operational Yellow Line stations such as ${metroLabel}.`,
        },
        {
            question: `Which blocks in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly explore PGs across ${locName}'s 8 blocks, including pockets around 5th Block, 7th Block, 80 Feet Road, Sony World Signal, and Nexus Forum Mall, as well as 1st and 8th Blocks near major colleges.`,
        },
        {
            question: `Which companies are located near ${locName} PGs?`,
            answer: `${locName} offers road connectivity to startup offices across its blocks as well as workplaces such as ${companyNames} and the Inner Ring Road / Outer Ring Road corridors. Commute times vary with traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Many PGs in ${locName} offer meal plans or shared pantry access, while others are room-only. Meal timings, menus, and inclusions vary by property — check each listing for details.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Wi-Fi and power backup availability vary by property. Check individual ${locName} listings on ${SITE_NAME} to confirm internet, power backup, and work-from-home facilities before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review the listed amenities on each ladies PG page and verify them during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Yes, ${locName} offers both shared and private room options across owner-run PGs and coliving stays. Exact room types and attachments vary by property — check each listing for current availability.`,
        },
        {
            question: `How is the commute from ${locName} to other Bangalore hubs?`,
            answer: `${locName} connects to HSR Layout, BTM Layout, Indiranagar, and Inner Ring Road via 80 Feet Road, 100 Feet Road, and Hosur Road. Actual travel times depend on peak-hour traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}, especially for four-wheelers. Check individual property details on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at ${topCollege} or Christ University find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending ${topCollege}, Christ University, and Jyoti Nivas College can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types and meal inclusions vary by property.`
                : `Yes. Students attending ${topCollege}, Christ University, and Jyoti Nivas College can browse verified PGs in ${locName} on ${SITE_NAME}. Check each listing for current rent, sharing options, and meal inclusions.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including ${topHospital} along with local clinics and pharmacies across the blocks.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, check pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period and lock-in terms for PGs in ${locName}?`,
            answer: `Notice periods, security deposits, and lock-in terms vary by PG operator and building. Confirm the exact agreement terms on the listing or during your property visit.`,
        },
        {
            question: `Why is ${locName} popular among students and working professionals?`,
            answer: `${locName} combines central South-East Bangalore access, proximity to Christ University and ${topCollege}, active commercial stretches around 5th Block and Nexus Forum Mall, and a wide mix of PGs and coliving stays.`,
        },
    ];
}
