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
    if (locality.slug === 'brookefield') {
        return generateBrookefieldFaqs(locality, stats);
    }
    if (locality.slug === 'electronic-city') {
        return generateElectronicCityFaqs(locality, stats);
    }
    if (locality.slug === 'marathahalli') {
        return generateMarathahalliFaqs(locality, stats);
    }
    if (locality.slug === 'kadubeesanahalli') {
        return generateKadubeesanahalliFaqs(locality, stats);
    }
    if (locality.slug === 'hsr-layout') {
        return generateHsrLayoutFaqs(locality, stats);
    }
    if (locality.slug === 'jp-nagar') {
        return generateJpNagarFaqs(locality, stats);
    }
    if (locality.slug === 'jayanagar') {
        return generateJayanagarFaqs(locality, stats);
    }
    if (locality.slug === 'indiranagar') {
        return generateIndiranagarFaqs(locality, stats);
    }
    if (locality.slug === 'halasuru') {
        return generateHalasuruFaqs(locality, stats);
    }
    if (locality.slug === 'aecs-layout') {
        return generateAecsLayoutFaqs(locality, stats);
    }
    if (locality.slug === 'btm') {
        return generateBtmLayoutFaqs(locality, stats);
    }
    if (locality.slug === 'whitefield') {
        return generateWhitefieldFaqs(locality, stats);
    }
    if (locality.slug === 'bommanahalli') {
        return generateBommanahalliFaqs(locality, stats);
    }
    if (locality.slug === 'mahadevapura') {
        return generateMahadevapuraFaqs(locality, stats);
    }
    if (locality.slug === 'hebbal') {
        return generateHebbalFaqs(locality, stats);
    }
    if (locality.slug === 'beml-layout') {
        return generateBemlLayoutFaqs(locality, stats);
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

function generateBrookefieldFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const operationalMetros = locality.nearbyMetroStations
        .filter((s) => s.isOperational)
        .map((s) => s.name);
    const metroLabel =
        operationalMetros.length >= 2
            ? `${operationalMetros[0]} and ${operationalMetros[1]}`
            : operationalMetros[0] || 'Kundalahalli Metro Station';
    const topHospital = locality.nearbyHospitals[0]?.name || 'Brookefield Hospital';
    const topCollege = locality.nearbyColleges[0]?.name || 'CMR Institute of Technology (CMRIT)';
    const companyNames = locality.nearbyCompanies.map((c) => c.name).slice(0, 3).join(', ') || 'major East Bangalore employers';
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by sharing type, room size, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which is the nearest metro station to PGs in ${locName}?`,
            answer: `${locName} is served by operational Namma Metro Purple Line stations nearby, including ${metroLabel}, along with BMTC buses and autos on ITPL Main Road.`,
        },
        {
            question: `Which areas in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs around AECS Layout, Kundalahalli Gate, ITPL Main Road, and near Brookefield Mall for convenient access to East Bangalore workplaces and colleges.`,
        },
        {
            question: `Which companies and tech parks are near ${locName} PGs?`,
            answer: `${locName} sits along the ITPL Main Road corridor connecting Whitefield and Marathahalli, offering access to Kalyani Tech Park, ITPL, and workplaces such as ${companyNames}. Actual commute times vary with traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal availability, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security features such as CCTV, access control, visitor rules, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Sharing options and room configurations vary across verified ${locName} PGs and coliving stays. Open each listing above to check current room types and availability.`,
        },
        {
            question: `How is the commute from ${locName} to Whitefield and Marathahalli?`,
            answer: `${locName} connects directly to Whitefield and Marathahalli via ITPL Main Road and Kundalahalli Gate, with Purple Line metro access at Kundalahalli Metro Station. Travel times depend on peak-hour road traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at ${topCollege} find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property.`
                : `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} on ${SITE_NAME}. Facilities and terms vary by property. Check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Brookefield Hospital and ${topHospital}, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period and lock-in terms for PGs in ${locName}?`,
            answer: `Facilities and terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do students and working professionals choose PGs in ${locName}?`,
            answer: `${locName} offers an established residential environment along ITPL Main Road between Whitefield and Marathahalli, with access to AECS Layout, CMRIT, Brookefield Mall, and Kundalahalli Metro Station.`,
        },
    ];
}

function generateElectronicCityFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const operationalMetros = locality.nearbyMetroStations
        .filter((s) => s.isOperational)
        .map((s) => s.name);
    const metroLabel =
        operationalMetros.length >= 2
            ? `${operationalMetros[0]} and ${operationalMetros[1]}`
            : operationalMetros[0] || 'Electronic City Metro Station';
    const topHospital = locality.nearbyHospitals[0]?.name || 'Kauvery Hospital Electronic City';
    const topCollege = locality.nearbyColleges[0]?.name || 'PES University (Electronic City Campus)';
    const companyNames = locality.nearbyCompanies.map((c) => c.name).slice(0, 3).join(', ') || 'Infosys, Wipro, and TCS';
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by sharing type, phase, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which is the nearest metro station to PGs in ${locName}?`,
            answer: `${locName} is directly served by operational Namma Metro Yellow Line stations, including ${metroLabel}, connecting commuters along Hosur Road toward Bommanahalli and Central Silk Board.`,
        },
        {
            question: `Which areas in ${locName} are popular for PGs and coliving?`,
            answer: `Tenants commonly look for PGs across Electronic City Phase 1, Phase 2, and Neeladri Road for access to tech campuses, local eateries, and daily essentials.`,
        },
        {
            question: `Which companies and IT campuses are located in ${locName}?`,
            answer: `${locName} hosts major IT and electronics campuses including ${companyNames} across Phase 1 and Phase 2. Actual commute times depend on your exact block and peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Sharing types and private room availability vary across verified ${locName} PGs and coliving stays. Open individual listings above to compare room options.`,
        },
        {
            question: `How is road and transit connectivity from ${locName}?`,
            answer: `${locName} connects to South Bangalore hubs via Hosur Road, the Hosur Road Elevated Expressway, BMTC buses, and the operational Yellow Line metro. Travel times depend on traffic and destination.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at ${topCollege} or IIIT Bangalore find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending ${topCollege} and IIIT Bangalore can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property.`
                : `Yes. Students attending ${topCollege} and IIIT Bangalore can browse verified PGs in ${locName} on ${SITE_NAME}. Facilities and terms vary by property. Check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to healthcare centers including ${topHospital} and Narayana Health City, along with neighborhood clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period and lock-in terms for PGs in ${locName}?`,
            answer: `Facilities and terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals and students choose PGs in ${locName}?`,
            answer: `${locName} combines proximity to Phase 1 and Phase 2 IT campuses, residential hubs like Neeladri Road, Hosur Road Elevated Expressway access, and operational Yellow Line metro connectivity.`,
        },
    ];
}

function generateMarathahalliFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const operationalMetro =
        locality.nearbyMetroStations.find((s) => s.isOperational)?.name || 'Kundalahalli Metro Station';
    const topHospital = locality.nearbyHospitals[0]?.name || "Rainbow Children's Hospital Marathahalli";
    const topCollege = locality.nearbyColleges[0]?.name || 'New Horizon College of Engineering';
    const companyNames = locality.nearbyCompanies.map((c) => c.name).slice(0, 3).join(', ') || 'major ORR employers';
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by sharing type, pocket, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which is the nearest operational metro station to PGs in ${locName}?`,
            answer: `Marathahalli and Kadubeesanahalli stations on the ORR Blue Line are currently upcoming (under construction). Today, residents typically connect via BMTC buses or autos to the operational Namma Metro Purple Line at ${operationalMetro}.`,
        },
        {
            question: `Which pockets in ${locName} are popular for PGs and coliving?`,
            answer: `Tenants commonly look for PGs around Spice Garden, AECS Layout, and near Marathahalli Bridge for access to Outer Ring Road and Old Airport Road.`,
        },
        {
            question: `Which tech parks and companies are near ${locName} PGs?`,
            answer: `${locName} sits along the Outer Ring Road corridor near Prestige Tech Park, Cessna Business Park, and Embassy TechVillage, as well as offices of ${companyNames}. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Facilities and rental terms vary by property. Check the individual PG listing on ${SITE_NAME} to confirm meal inclusions.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Both shared and private room options are listed across ${locName} PGs and coliving stays. Exact room types and availability vary by property — check the individual PG listing.`,
        },
        {
            question: `How is road and public transit connectivity from ${locName}?`,
            answer: `${locName} connects Whitefield, Bellandur, and Old Airport Road via the Outer Ring Road junction and the Marathahalli Bridge BMTC Volvo hub, with Purple Line metro access at ${operationalMetro}. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at ${topCollege} find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Facilities and rental terms vary by property. Check the individual PG listing.`
                : `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} on ${SITE_NAME}. Facilities and rental terms vary by property. Check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare centers including ${topHospital}, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period and lock-in terms for PGs in ${locName}?`,
            answer: `Facilities and rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals and students choose PGs in ${locName}?`,
            answer: `${locName} combines Outer Ring Road and Old Airport Road junction access, residential pockets like Spice Garden and AECS Layout, proximity to Prestige Tech Park and Cessna Business Park, and the Marathahalli Bridge BMTC Volvo hub.`,
        },
    ];
}

function generateKadubeesanahalliFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const topHospital = locality.nearbyHospitals[0]?.name || 'Sakra World Hospital';
    const topCollege = locality.nearbyColleges[0]?.name || 'New Horizon College of Engineering';
    const companyNames = locality.nearbyCompanies.map((c) => c.name).slice(0, 3).join(', ') || 'major ORR employers';
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by sharing type, location, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Is there an operational metro station in ${locName}?`,
            answer: `No. The planned Namma Metro Blue Line stations at Kadubeesanahalli, Bellandur, and Marathahalli are currently under construction and not yet operational. Commuters in ${locName} rely on Outer Ring Road, Panathur Road, BMTC bus routes along ORR, autos, and cabs.`,
        },
        {
            question: `Which pockets in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly explore PGs along Panathur Road, near the Kadubeesanahalli Underpass, and in residential lanes off Outer Ring Road for convenient access to nearby business parks and colleges.`,
        },
        {
            question: `Which tech parks and companies are near ${locName} PGs?`,
            answer: `${locName} sits on the Outer Ring Road IT corridor near Embassy TechVillage, Cessna Business Park, Helios Business Park, and Prestige Tech Park, with offices of ${companyNames} nearby. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across verified ${locName} PGs and coliving stays. Open each listing above to check current availability and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects along Outer Ring Road between Bellandur and Marathahalli, with access via Panathur Road, Kadubeesanahalli Underpass, and regular BMTC buses running on the ORR corridor. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at ${topCollege} find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare centers including ${topHospital}, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals and students choose PGs in ${locName}?`,
            answer: `${locName} offers Outer Ring Road connectivity between Bellandur and Marathahalli, proximity to Embassy TechVillage, Cessna Business Park, Helios Business Park, Prestige Tech Park, and ${topCollege}, along with everyday residential access off Panathur Road.`,
        },
    ];
}

function generateHsrLayoutFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const operationalMetro =
        locality.nearbyMetroStations.find((s) => s.isOperational)?.name || 'Central Silk Board Metro Station';
    const topHospital = locality.nearbyHospitals[0]?.name || 'Narayana Multispeciality Hospital HSR Layout';
    const topCollege = locality.nearbyColleges[0]?.name || 'National Institute of Fashion Technology (NIFT)';
    const companyNames = locality.nearbyCompanies.map((c) => c.name).slice(0, 3).join(', ') || 'startup and tech offices';
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by sector, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which is the nearest operational metro station to PGs in ${locName}?`,
            answer: `The nearest operational metro access is ${operationalMetro} on the Namma Metro Yellow Line. The planned HSR Layout and Ibbalur stations on the ORR Blue Line are currently under construction and not yet operational.`,
        },
        {
            question: `Which sectors and stretches in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs across ${locName} Sectors 1 to 7, especially around 27th Main Road, 14th Main Road, 19th Main Road, BDA Complex, and Agara for convenient access to cafes, coworking spaces, and Outer Ring Road.`,
        },
        {
            question: `Which workplaces and corridors are accessible from ${locName} PGs?`,
            answer: `${locName} hosts numerous startup offices and coworking hubs and connects via Outer Ring Road and Hosur Road toward workplaces such as ${companyNames}, Koramangala, Bellandur, and Electronic City. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across verified ${locName} PGs and coliving stays. Open each listing above to check current availability and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects directly to Outer Ring Road, Central Silk Board, Koramangala, and Sarjapur Road, with regular BMTC bus services running along 27th Main Road, Agara, and the ORR corridor. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at ${topCollege} find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending ${topCollege} can browse verified PGs in ${locName} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including ${topHospital}, along with local clinics and pharmacies across Sectors 1 to 7.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals and students choose PGs in ${locName}?`,
            answer: `${locName} offers planned residential sectors (Sectors 1 to 7), active stretches along 27th Main Road and 14th Main Road, proximity to BDA Complex, Agara Lake, and ${topCollege}, road access to Outer Ring Road, and operational Yellow Line metro access via ${operationalMetro}.`,
        },
    ];
}

function generateJpNagarFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by phase, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is served by the operational Namma Metro Green Line at J.P. Nagar Metro Station along Kanakapura Road, with Green and Yellow Line interchange access at nearby Rashtreeya Vidyalaya Road Metro Station. The planned Pink Line corridor along Bannerghatta Road (including JP Nagar 4th Phase) is currently under construction and not yet operational.`,
        },
        {
            question: `Which phases and stretches in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly explore PGs across ${locName} Phases 1 to 9, including stretches along 15th Cross / 100 Feet Ring Road, 24th Main Road, Bannerghatta Road, and Kanakapura Road near landmarks such as Ranga Shankara, JP Nagar Mini Forest, and Vega City Mall.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects across South Bangalore via Bannerghatta Road, Kanakapura Road, and 15th Cross / 100 Feet Ring Road, with regular BMTC bus routes linking Jayanagar, BTM Layout, Silk Board, and Majestic. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across verified ${locName} PGs and coliving stays. Open each listing above to check current availability and inclusions.`,
        },
        {
            question: `Which workplaces and commercial areas are accessible from ${locName}?`,
            answer: `${locName} offers road and metro connectivity toward Bannerghatta Road offices, Jayanagar, BTM Layout, Koramangala, and South Bangalore corridors. Travel times vary with traffic and transit mode.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying near Bannerghatta Road or Kanakapura Road find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending nearby institutions such as IIM Bangalore, Dayananda Sagar Institutions, and RV Institute of Management can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending nearby institutions such as IIM Bangalore, Dayananda Sagar Institutions, and RV Institute of Management can browse verified PGs in ${locName} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Aster RV Hospital in JP Nagar and major hospitals along Bannerghatta Road such as Apollo Hospital and Fortis Hospital, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals and students choose PGs in ${locName}?`,
            answer: `${locName} combines established residential pockets across Phases 1 to 9, operational Namma Metro Green Line access at J.P. Nagar Metro Station, everyday amenities along 24th Main Road and 15th Cross, and landmarks such as Ranga Shankara, JP Nagar Mini Forest, and Vega City Mall.`,
        },
    ];
}

function generateJayanagarFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by block, sharing type, and included services. Check the live verified listing above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is directly served by operational Namma Metro Green Line stations at Jayanagar Metro Station and South End Circle Metro Station, with Green and Yellow Line interchange access at nearby Rashtreeya Vidyalaya Road Metro Station. The planned Pink Line along nearby Bannerghatta Road is currently under construction and not yet operational.`,
        },
        {
            question: `Which blocks and stretches in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for accommodation across ${locName} Blocks 1 to 9, especially around Jayanagar 4th Block Shopping Complex, 11th Main Road, 9th Main Road, South End Circle, RV Road, and Madhavan Park.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects to South and Central Bangalore via RV Road, South End Circle, 11th Main Road, and nearby Bannerghatta Road, with regular BMTC bus services toward Majestic, JP Nagar, BTM Layout, and Koramangala. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in a PG in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review the listed amenities on the individual PG page on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName}?`,
            answer: `Room types and sharing options vary by property and current availability. Open the live ${listingPhrase} above on ${SITE_NAME} to check exact room configurations and inclusions.`,
        },
        {
            question: `Which workplaces and areas are accessible from ${locName}?`,
            answer: `${locName} offers Green Line and Yellow Line metro interchange access along with road connectivity toward Bannerghatta Road, JP Nagar, BTM Layout, Koramangala, and Central Bangalore. Travel times vary with traffic and transit mode.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at Jayanagar colleges find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending nearby colleges such as NMKRV College for Women, National College Jayanagar, Vijaya College, BES College, and Jain University Jayanagar can check ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending nearby colleges such as NMKRV College for Women, National College Jayanagar, Vijaya College, BES College, and Jain University Jayanagar can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to healthcare facilities including Sagar Hospitals Jayanagar, Apollo Specialty Hospital Jayanagar, Cloudnine Hospital Jayanagar, and nearby Sri Jayadeva Institute of Cardiovascular Sciences, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PG accommodation with zero brokerage so you can inspect photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do students and working professionals choose ${locName}?`,
            answer: `${locName} offers planned residential blocks (Blocks 1 to 9), operational Namma Metro Green Line stations at Jayanagar and South End Circle, everyday retail around 4th Block Shopping Complex and 11th Main Road, and established colleges and hospitals nearby.`,
        },
    ];
}

function generateIndiranagarFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by pocket, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is directly served by operational Namma Metro Purple Line stations at Indiranagar Metro Station (on CMH Road), Halasuru Metro Station, and Swami Vivekananda Road Metro Station, with Baiyappanahalli further east along Old Madras Road. These connect commuters toward MG Road, Majestic, and Whitefield.`,
        },
        {
            question: `Which roads and pockets in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs in HAL 2nd Stage and along residential lanes off 100 Feet Road, 12th Main Road, CMH Road, and 80 Feet Road for convenient access to metro stations, eateries, and daily essentials.`,
        },
        {
            question: `Which workplaces and business hubs are accessible from ${locName}?`,
            answer: `${locName} offers road and Purple Line metro connectivity toward Domlur, Embassy GolfLinks (EGL), Bagmane Tech Park, MG Road, and Central Bangalore, as well as East Bangalore corridors along Old Airport Road and Old Madras Road. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across verified ${locName} PGs and coliving stays. Open each listing above to check current availability and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects across East and Central Bangalore via 100 Feet Road, CMH Road, Old Airport Road, and Old Madras Road, supported by regular BMTC bus routes and operational Purple Line metro stations. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can interns and young professionals find verified PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Interns and working professionals can browse verified PGs in ${locName} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Interns and working professionals can browse verified PGs in ${locName} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to healthcare facilities including Chinmaya Mission Hospital on CMH Road and Manipal Hospital on Old Airport Road, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can compare photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals choose PGs in ${locName}?`,
            answer: `${locName} combines operational Namma Metro Purple Line access at Indiranagar, Halasuru, and Swami Vivekananda Road stations, active commercial stretches along 100 Feet Road and 12th Main Road, residential pockets in HAL 2nd Stage, and road access toward Domlur, EGL, and Central Bangalore.`,
        },
    ];
}

function generateHalasuruFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by pocket, sharing type, and included services. Check the live verified listing above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is directly served by operational Namma Metro Purple Line stations at Halasuru Metro Station, Trinity Metro Station, and Indiranagar Metro Station, providing direct metro connectivity toward MG Road, Majestic, and Whitefield.`,
        },
        {
            question: `Which pockets and landmarks in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for accommodation around Ulsoor Lake (Halasuru Lake), Cambridge Layout, Murphy Town, Jogupalya, Trinity Circle, Halasuru Someshwara Temple, and 1 MG – Lido Mall.`,
        },
        {
            question: `Which workplaces and commercial corridors are accessible from ${locName}?`,
            answer: `${locName} sits between MG Road and Indiranagar along Old Madras Road, offering Purple Line metro and road connectivity toward Central Bangalore, Indiranagar, Domlur, and East Bangalore offices. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in a PG in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review the listed amenities on the individual PG page on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName}?`,
            answer: `Room types and sharing options vary by property and current availability. Open the live ${listingPhrase} above on ${SITE_NAME} to check exact room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects across Central and East Bangalore via Old Madras Road, MG Road, and Trinity Circle, supported by regular BMTC bus services and operational Purple Line metro stations. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can interns and working professionals find verified PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Interns and working professionals can check ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Interns and working professionals can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Chinmaya Mission Hospital on CMH Road and Manipal Hospital on Old Airport Road, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PG accommodation with zero brokerage so you can inspect photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals choose ${locName}?`,
            answer: `${locName} combines operational Namma Metro Purple Line access at Halasuru, Trinity, and Indiranagar stations, proximity to MG Road and Indiranagar, established pockets such as Cambridge Layout and Murphy Town, and landmarks including Ulsoor Lake and 1 MG – Lido Mall.`,
        },
    ];
}

function generateAecsLayoutFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by block, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is served by operational Namma Metro Purple Line stations nearby, including Kundalahalli Metro Station, Seetharamapalya Metro Station, and Hoodi Metro Station, connecting commuters toward Whitefield, Indiranagar, and Majestic.`,
        },
        {
            question: `Which blocks and stretches in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs across ${locName} Blocks A to D, along AECS Layout Main Road, and near Kundalahalli Gate and Brookefield Mall for convenient access to ITPL Main Road and local eateries.`,
        },
        {
            question: `Which tech parks and workplaces are accessible from ${locName}?`,
            answer: `${locName} sits off ITPL Main Road between Brookefield and Kundalahalli Gate, offering road and Purple Line metro access toward Kalyani Tech Park, ITPL, Whitefield, and Marathahalli workplaces. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across ${listingPhrase}. Open individual listings above on ${SITE_NAME} to check current room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects to Whitefield, Brookefield, and Marathahalli via AECS Layout Main Road, Kundalahalli Gate, and ITPL Main Road, supported by regular BMTC buses and nearby Purple Line metro stations. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at CMRIT find verified PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending CMR Institute of Technology (CMRIT) on AECS Layout Main Road can browse ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending CMR Institute of Technology (CMRIT) on AECS Layout Main Road can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Brookefield Hospital and RXDx Healthcare, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can inspect photos, compare pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do students and working professionals choose PGs in ${locName}?`,
            answer: `${locName} combines planned residential Blocks A to D along AECS Layout Main Road, direct access to CMRIT and Brookefield Mall, road connectivity along ITPL Main Road toward Kalyani Tech Park and ITPL, and operational Purple Line metro access at Kundalahalli Metro Station.`,
        },
    ];
}

function generateBtmLayoutFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by stage, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is directly served by operational Namma Metro Yellow Line stations at BTM Layout Metro Station and Central Silk Board Metro Station, with Green and Yellow Line interchange access at nearby Rashtreeya Vidyalaya Road Metro Station. The planned Pink Line along nearby Bannerghatta Road is currently under construction and not yet operational.`,
        },
        {
            question: `Which stages and pockets in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs across BTM 1st Stage and 2nd Stage, especially around 16th Main Road, Udupi Garden and Udupi Garden Signal, BTM Lake (Madiwala Lake), and stretches near Silk Board Junction.`,
        },
        {
            question: `Which workplaces and commercial corridors are accessible from ${locName}?`,
            answer: `${locName} connects directly to Outer Ring Road, Bannerghatta Road, and Hosur Road via Silk Board Junction, offering road and Yellow Line metro connectivity toward Koramangala, HSR Layout, Electronic City, and South Bangalore offices. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across ${listingPhrase}. Open individual listings above on ${SITE_NAME} to check current room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} sits along Outer Ring Road and Bannerghatta Road near Silk Board Junction, supported by regular BMTC bus routes and operational Namma Metro Yellow Line stations. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at Christ University or IIM Bangalore find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending nearby institutions such as Christ University and IIM Bangalore can browse ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending nearby institutions such as Christ University and IIM Bangalore can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Jayadeva Hospital and St. John's Hospital, along with local clinics and pharmacies across 1st Stage and 2nd Stage.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can inspect photos, compare pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do students and working professionals choose PGs in ${locName}?`,
            answer: `${locName} combines operational Namma Metro Yellow Line connectivity at BTM Layout and Central Silk Board stations, active residential pockets in 1st Stage and 2nd Stage around 16th Main Road and Udupi Garden, and road access toward Koramangala, HSR Layout, Bannerghatta Road, and Electronic City.`,
        },
    ];
}

function generateWhitefieldFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by pocket, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is directly served by operational Namma Metro Purple Line stations including Kadugodi Tree Park Metro Station, Hope Farm Channasandra, Pattandur Agrahara, and Sri Sathya Sai Hospital, connecting commuters toward Indiranagar, MG Road, and Majestic.`,
        },
        {
            question: `Which pockets and stretches in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs around ITPL, Whitefield Main Road, Kadugodi, Hope Farm Junction, Pattandur Agrahara, and Hoodi for convenient access to tech parks, Purple Line metro stations, and everyday amenities.`,
        },
        {
            question: `Which tech parks and companies are near ${locName} PGs?`,
            answer: `${locName} hosts International Tech Park Bangalore (ITPL) and major corporate campuses along Whitefield Main Road and Hoodi, with offices of TCS, Infosys, Accenture, and SAP Labs in the corridor. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across ${listingPhrase}. Open individual listings above on ${SITE_NAME} to check current room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects to East and Central Bangalore via Whitefield Main Road, ITPL Main Road, and Old Madras Road, supported by frequent BMTC bus routes and operational Namma Metro Purple Line stations. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at MVJCE or CMRIT find verified PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending MVJ College of Engineering (MVJCE) or CMR Institute of Technology (CMRIT) can browse ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending MVJ College of Engineering (MVJCE) or CMR Institute of Technology (CMRIT) can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to healthcare facilities including Manipal Hospital Whitefield, Vydehi Hospital, and Sri Sathya Sai Super Speciality Hospital, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can inspect photos, compare pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals and students choose PGs in ${locName}?`,
            answer: `${locName} combines major IT campuses around ITPL, operational Namma Metro Purple Line access from Kadugodi Tree Park to Hoodi, established residential pockets around Hope Farm and Whitefield Main Road, and nearby hospitals and colleges.`,
        },
    ];
}

function generateBommanahalliFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by pocket, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is directly served by the operational Namma Metro Yellow Line at Bommanahalli Metro Station along Hosur Road (NH 44), connecting commuters toward Central Silk Board, BTM Layout, and Electronic City.`,
        },
        {
            question: `Which residential pockets in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs in Roopena Agrahara, Hongasandra, Hosapalya, and stretches along Hosur Road (NH 44) for convenient access to Bommanahalli Metro Station, AMR Tech Park, and daily essentials.`,
        },
        {
            question: `Which workplaces and corridors are accessible from ${locName}?`,
            answer: `${locName} hosts AMR Tech Park in Hongasandra and connects along Hosur Road (NH 44) and the operational Yellow Line metro toward Electronic City, HSR Layout, BTM Layout, and Silk Board Junction. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across ${listingPhrase}. Open individual listings above on ${SITE_NAME} to check current room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} sits directly on Hosur Road (NH 44) between Silk Board Junction and Electronic City, supported by frequent BMTC bus services and operational Yellow Line metro connectivity at Bommanahalli Metro Station. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at The Oxford College of Engineering find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending The Oxford College of Engineering can browse ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending The Oxford College of Engineering can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Kauvery Hospital, Narayana Multispeciality Hospital HSR, and St. John's Hospital, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can inspect photos, compare pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals and students choose PGs in ${locName}?`,
            answer: `${locName} combines operational Namma Metro Yellow Line access at Bommanahalli Metro Station, direct Hosur Road (NH 44) connectivity between Silk Board and Electronic City, residential pockets like Roopena Agrahara and Hongasandra, and proximity to AMR Tech Park and The Oxford College of Engineering.`,
        },
    ];
}

function generateMahadevapuraFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by pocket, sharing type, and included services. Check the live verified listings above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} is directly served by operational Namma Metro Purple Line stations at Garudacharapalya Metro Station, Singayyanapalya Metro Station, Hoodi Metro Station, and KR Puram Metro Station, connecting commuters toward Whitefield, Indiranagar, and Majestic.`,
        },
        {
            question: `Which pockets and landmarks in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for PGs around Garudacharapalya, Singayyanapalya, Whitefield Main Road, Phoenix Marketcity, VR Bengaluru, and Brigade Metropolis for convenient access to Purple Line metro stations and offices.`,
        },
        {
            question: `Which tech parks and companies are near ${locName} PGs?`,
            answer: `${locName} sits along Whitefield Main Road and Outer Ring Road near Bagmane World Technology Center, Brigade Metropolis, and Samsung R&D Institute (SRI-B), with access toward Whitefield and KR Puram workplaces. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in ladies PGs in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review each ladies PG listing on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName} PGs?`,
            answer: `Room types and sharing options vary across ${listingPhrase}. Open individual listings above on ${SITE_NAME} to check current room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects across East Bangalore via Whitefield Main Road and Outer Ring Road, supported by frequent BMTC bus services and operational Purple Line metro stations. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students and interns find verified PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students and interns in East Bangalore can browse ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students and interns in East Bangalore can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Manipal Hospital Whitefield and Rainbow Children's Hospital Marathahalli, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PGs with zero brokerage so you can inspect photos, compare pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals choose PGs in ${locName}?`,
            answer: `${locName} combines operational Namma Metro Purple Line stations at Garudacharapalya and Singayyanapalya, proximity to Bagmane World Technology Center, Brigade Metropolis, and Samsung R&D (SRI-B), and retail landmarks like Phoenix Marketcity and VR Bengaluru.`,
        },
    ];
}

function generateHebbalFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG listing in ${locName}`
            : count > 1
              ? `${count} verified PG listings in ${locName}`
              : `verified PG listings in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by pocket, sharing type, and included services. Check the live verified listing above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Is there an operational metro station in ${locName}?`,
            answer: `No. ${locName} does not have an operational metro station yet. The planned Namma Metro Blue Line (Airport corridor) station at Hebbal is currently under construction and not yet operational. Commuters currently rely on Bellary Road (NH 44), Outer Ring Road, and BMTC buses.`,
        },
        {
            question: `Which pockets and landmarks in ${locName} are popular for PGs and coliving?`,
            answer: `Residents commonly look for accommodation around Hebbal Flyover, Bellary Road (NH 44), Outer Ring Road, Hebbal Lake, Esteem Mall, and stretches heading toward Manyata Tech Park and Kirloskar Business Park.`,
        },
        {
            question: `Which tech parks and workplaces are accessible from ${locName}?`,
            answer: `${locName} offers direct road access along Outer Ring Road and Bellary Road (NH 44) toward Manyata Tech Park, Kirloskar Business Park, and North Bangalore offices. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in a PG in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review the listed amenities on the individual PG page on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName}?`,
            answer: `Room types and sharing options vary by property and current availability. Open the live ${listingPhrase} above on ${SITE_NAME} to check exact room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} sits at the Hebbal Flyover junction of Bellary Road (NH 44) and Outer Ring Road (ORR), served by frequent BMTC bus routes and airport Vayu Vajra buses connecting North Bangalore, Central Bangalore, and Kempegowda International Airport. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can interns and professionals working near Manyata Tech Park find PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Interns and professionals working near Manyata Tech Park or Kirloskar Business Park can check ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Interns and professionals working near Manyata Tech Park or Kirloskar Business Park can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Bangalore Baptist Hospital, Manipal Hospital Hebbal, and Aster CMI Hospital, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PG accommodation with zero brokerage so you can inspect photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals choose ${locName}?`,
            answer: `${locName} offers North Bangalore junction connectivity via Hebbal Flyover, Bellary Road (NH 44), and Outer Ring Road, proximity to Manyata Tech Park, Kirloskar Business Park, Hebbal Lake, and Esteem Mall, and access to major hospitals.`,
        },
    ];
}

function generateBemlLayoutFaqs(locality: HydratedLocality, stats?: PgLocalityStats | null): FaqItem[] {
    const locName = locality.name;
    const minPriceLabel = stats && stats.minPrice != null ? `₹${stats.minPrice.toLocaleString('en-IN')}` : null;
    const count = stats?.count ?? 0;
    const listingPhrase =
        count === 1
            ? `1 verified PG in ${locName}`
            : count > 1
              ? `${count} verified PGs in ${locName}`
              : `verified PGs in ${locName}`;

    return [
        {
            question: `What is the average rent for a PG in ${locName}, Bangalore?`,
            answer:
                liveRentAnswer(locName, stats) ??
                `Monthly rent for a PG in ${locName} varies by sharing type, room features, and included services. Check the live verified listing above on ${SITE_NAME} for current pricing.`,
        },
        {
            question: `Which metro stations serve PGs in ${locName}?`,
            answer: `${locName} (Brookefield / Tubarahalli) is served by operational Namma Metro Purple Line stations nearby, including Kundalahalli Metro Station, Seetharamapalya Metro Station, and Hoodi Metro Station, connecting commuters toward Whitefield, Indiranagar, and Majestic.`,
        },
        {
            question: `Which landmarks and pockets are near ${locName} PGs?`,
            answer: `${locName} sits off ITPL Main Road in East Bangalore near Brigade Tech Gardens, Brookefield, AECS Layout, Kundalahalli Gate, and Brookefield Mall.`,
        },
        {
            question: `Which tech parks and workplaces are accessible from ${locName}?`,
            answer: `${locName} offers road and Purple Line metro access toward Brigade Tech Gardens, Kalyani Tech Park, ITPL, Whitefield, and Marathahalli workplaces along ITPL Main Road. Actual commute times depend on peak-hour traffic.`,
        },
        {
            question: `Do PGs in ${locName} provide meals and food options?`,
            answer: `Meal plans, menus, and kitchen access vary by property. Check the individual PG listing on ${SITE_NAME} to confirm whether meals are included.`,
        },
        {
            question: `Are Wi-Fi and power backup available in ${locName} PGs?`,
            answer: `Facilities such as Wi-Fi and power backup vary by property. Check the individual PG listing on ${SITE_NAME} to confirm internet and power backup availability before booking.`,
        },
        {
            question: `What safety features should I check in a PG in ${locName}, Bangalore?`,
            answer: `Security amenities such as CCTV, access control, visitor policies, and on-site staff vary by property. Review the listed amenities on the individual PG page on ${SITE_NAME} and verify details during a site visit.`,
        },
        {
            question: `Are single rooms and shared rooms available in ${locName}?`,
            answer: `Room types and sharing options vary by property and current availability. Open the live ${listingPhrase} above on ${SITE_NAME} to check exact room configurations and inclusions.`,
        },
        {
            question: `How is road and BMTC bus connectivity from ${locName}?`,
            answer: `${locName} connects to Brookefield, Whitefield, and Marathahalli via ITPL Main Road and Kundalahalli Gate, supported by regular BMTC buses and nearby Purple Line metro stations. Travel times vary with traffic.`,
        },
        {
            question: `Is two-wheeler or car parking available in ${locName} PGs?`,
            answer: `Parking availability varies by building in ${locName}. Check the individual PG listing on ${SITE_NAME} to confirm two-wheeler or car parking.`,
        },
        {
            question: `Can students studying at CMRIT find verified PG stays in ${locName}?`,
            answer: minPriceLabel
                ? `Yes. Students attending CMR Institute of Technology (CMRIT) nearby can check ${listingPhrase} starting from ${minPriceLabel} per month on ${SITE_NAME}. Sharing types, meals, and facilities vary by property — check the individual PG listing.`
                : `Yes. Students attending CMR Institute of Technology (CMRIT) nearby can browse ${listingPhrase} on ${SITE_NAME}. Facilities and terms vary by property — check the individual PG listing.`,
        },
        {
            question: `What are the nearby hospitals around ${locName}?`,
            answer: `Residents in ${locName} have access to nearby healthcare facilities including Brookefield Hospital and RXDx Healthcare, along with local clinics and pharmacies.`,
        },
        {
            question: `Is there any brokerage fee to book a PG in ${locName} on MakeMyStay?`,
            answer: `No. ${SITE_NAME} lists verified PG accommodation with zero brokerage so you can inspect photos, review pricing, and schedule visits directly.`,
        },
        {
            question: `What are the notice period, deposit, and lock-in terms for PGs in ${locName}?`,
            answer: `Rental terms such as notice periods, security deposits, and lock-in durations vary by property. Check the individual PG listing or confirm during your site visit.`,
        },
        {
            question: `Why do working professionals choose ${locName}?`,
            answer: `${locName} offers a quiet East Bangalore residential setting off ITPL Main Road near Brigade Tech Gardens, Brookefield Mall, AECS Layout, Kalyani Tech Park, and operational Purple Line metro access at Kundalahalli Metro Station.`,
        },
    ];
}
