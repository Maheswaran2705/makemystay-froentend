/**
 * SEO Data Layer: Metro Stations
 * Single source of truth for Namma Metro connectivity across Bangalore localities.
 * Powering commute calculators, locality landing pages, FAQ generation, and local schema.
 */

export type MetroLine = 'Purple' | 'Green' | 'Yellow' | 'Blue' | 'Pink';

export interface MetroStation {
    /** Unique internal identifier */
    id: string;
    /** URL-friendly slug */
    slug: string;
    /** Official or common station name */
    name: string;
    /** Metro corridor line name */
    line: MetroLine;
    /** Primary locality slug where station is located or closest */
    locality: string;
    /** WGS84 geographical coordinates for mapping and distance calculation */
    coordinates: {
        latitude: number;
        longitude: number;
    };
    /** Whether the station is currently operational or under construction/upcoming */
    isOperational: boolean;
    /** Detailed SEO description of the station and its connectivity benefits */
    description: string;
    /** Relevant SEO keywords for search engine matching */
    keywords: string[];
}

export const METRO_STATIONS: MetroStation[] = [
    {
        id: 'metro-kadugodi-tree-park',
        slug: 'kadugodi-tree-park-metro',
        name: 'Kadugodi Tree Park Metro Station',
        line: 'Purple',
        locality: 'whitefield',
        coordinates: { latitude: 12.9904, longitude: 77.7567 },
        isOperational: true,
        description: 'Eastern terminal station on the Namma Metro Purple Line serving Whitefield, Varthur Road, and Kadugodi residential clusters.',
        keywords: ['PG near Kadugodi metro station', 'Kadugodi Tree Park metro PG', 'PG near Whitefield metro']
    },
    {
        id: 'metro-hopefarm-channasandra',
        slug: 'hopefarm-channasandra-metro',
        name: 'Hopefarm Channasandra Metro Station',
        line: 'Purple',
        locality: 'whitefield',
        coordinates: { latitude: 12.9845, longitude: 77.7521 },
        isOperational: true,
        description: 'Major Purple Line station near Hope Farm junction connecting Whitefield and ITPL main roads.',
        keywords: ['PG near Hopefarm metro station', 'Channasandra metro PG', 'PG near Hope Farm Whitefield']
    },
    {
        id: 'metro-sri-sathya-sai-hospital',
        slug: 'sri-sathya-sai-hospital-metro',
        name: 'Sri Sathya Sai Hospital Metro Station',
        line: 'Purple',
        locality: 'whitefield',
        coordinates: { latitude: 12.9818, longitude: 77.7428 },
        isOperational: true,
        description: 'Operational Purple Line station located opposite Sri Sathya Sai Institute of Higher Medical Sciences in Whitefield.',
        keywords: ['PG near Sathya Sai hospital metro', 'PG near Sathya Sai Whitefield', 'Whitefield hospital metro PG']
    },
    {
        id: 'metro-pattandur-agrahara',
        slug: 'pattandur-agrahara-metro',
        name: 'Pattandur Agrahara Metro Station',
        line: 'Purple',
        locality: 'whitefield',
        coordinates: { latitude: 12.9862, longitude: 77.7345 },
        isOperational: true,
        description: 'Key Purple Line station directly serving International Tech Park Bangalore (ITPL) and surrounding tech hubs in Whitefield.',
        keywords: ['PG near Pattandur Agrahara metro', 'PG near ITPL metro station', 'walkable PG near ITPL metro']
    },
    {
        id: 'metro-kundalahalli',
        slug: 'kundalahalli-metro',
        name: 'Kundalahalli Metro Station',
        line: 'Purple',
        locality: 'brookefield',
        coordinates: { latitude: 12.9734, longitude: 77.7178 },
        isOperational: true,
        description: 'Purple Line station serving Kundalahalli gate, Brookefield, and ITPL main road tech corridor.',
        keywords: ['PG near Kundalahalli metro', 'PG near Brookefield metro station', 'Kundalahalli gate PG']
    },
    {
        id: 'metro-nallurhalli',
        slug: 'nallurhalli-metro',
        name: 'Nallurhalli Metro Station',
        line: 'Purple',
        locality: 'whitefield',
        coordinates: { latitude: 12.9732, longitude: 77.7289 },
        isOperational: true,
        description: 'Operational metro station on the Purple Line serving Nallurhalli, Siddapura, and Panathur road commuters.',
        keywords: ['PG near Nallurhalli metro', 'Nallurhalli metro station PG', 'PG near Panathur metro']
    },
    {
        id: 'metro-seetharamapalya',
        slug: 'seetharamapalya-metro',
        name: 'Seetharamapalya Metro Station',
        line: 'Purple',
        locality: 'hoodi',
        coordinates: { latitude: 12.9875, longitude: 77.7163 },
        isOperational: true,
        description: 'Purple Line station on Grafite India Road serving Hoodi circle and Seetharamapalya industrial/tech areas.',
        keywords: ['PG near Seetharamapalya metro', 'PG near Graphite India Bangalore', 'Hoodi circle metro PG']
    },
    {
        id: 'metro-hoodi',
        slug: 'hoodi-metro',
        name: 'Hoodi Metro Station',
        line: 'Purple',
        locality: 'hoodi',
        coordinates: { latitude: 12.9912, longitude: 77.7118 },
        isOperational: true,
        description: 'Operational Purple Line station serving Hoodi residential and tech corporate offices along Whitefield road.',
        keywords: ['PG near Hoodi metro station', 'Hoodi metro PG Bangalore', 'PG near Hoodi circle']
    },
    {
        id: 'metro-garudacharapalya',
        slug: 'garudacharapalya-metro',
        name: 'Garudacharapalya Metro Station',
        line: 'Purple',
        locality: 'mahadevapura',
        coordinates: { latitude: 12.9945, longitude: 77.6982 },
        isOperational: true,
        description: 'Operational Namma Metro Purple Line station on Whitefield Main Road serving Mahadevapura commuters and nearby tech parks including Brigade Metropolis.',
        keywords: ['PG near Garudacharapalya metro', 'Mahadevapura metro station PG', 'PG near Brigade Metropolis metro']
    },
    {
        id: 'metro-singayyanapalya',
        slug: 'singayyanapalya-metro',
        name: 'Singayyanapalya Metro Station',
        line: 'Purple',
        locality: 'mahadevapura',
        coordinates: { latitude: 12.9961, longitude: 77.6895 },
        isOperational: true,
        description: 'Purple Line station near Phoenix Marketcity and VR Bengaluru mall serving Mahadevapura and KR Puram borders.',
        keywords: ['PG near Singayyanapalya metro', 'PG near Phoenix Marketcity Bangalore', 'Mahadevapura mall metro PG']
    },
    {
        id: 'metro-kr-puram',
        slug: 'kr-puram-metro',
        name: 'KR Puram Metro Station',
        line: 'Purple',
        locality: 'kr-puram',
        coordinates: { latitude: 13.0012, longitude: 77.6775 },
        isOperational: true,
        description: 'Major interchange and operational Purple Line station at KR Puram Railway Station junction connecting East Bangalore.',
        keywords: ['PG near KR Puram metro station', 'KR Puram railway station PG', 'PG near KR Puram bridge']
    },
    {
        id: 'metro-baiyappanahalli',
        slug: 'baiyappanahalli-metro',
        name: 'Baiyappanahalli Metro Station',
        line: 'Purple',
        locality: 'kr-puram',
        coordinates: { latitude: 12.9908, longitude: 77.6525 },
        isOperational: true,
        description: 'Primary interchange station on the Purple Line connecting Old Madras Road, CV Raman Nagar, and central Bangalore.',
        keywords: ['PG near Baiyappanahalli metro', 'Baiyappanahalli metro PG Bangalore', 'PG near Old Madras road metro']
    },
    {
        id: 'metro-electronic-city',
        slug: 'electronic-city-metro',
        name: 'Electronic City Metro Station',
        line: 'Yellow',
        locality: 'electronic-city',
        coordinates: { latitude: 12.8465, longitude: 77.6754 },
        isOperational: true,
        description: 'Operational Namma Metro Yellow Line elevated station serving Electronic City Phase 1, Phase 2, and major IT campuses along Hosur Road.',
        keywords: ['PG near Electronic City metro', 'Yellow line metro PG Electronic City', 'Infosys metro station PG']
    },
    {
        id: 'metro-hsr-layout',
        slug: 'hsr-layout-metro',
        name: 'HSR Layout Metro Station',
        line: 'Blue',
        locality: 'hsr-layout',
        coordinates: { latitude: 12.9123, longitude: 77.6441 },
        isOperational: false,
        description: 'Upcoming Blue Line metro station serving HSR Layout Sectors 1, 2, and 3 along the Central Silk Board to KR Puram ORR corridor.',
        keywords: ['PG near HSR Layout metro', 'HSR Layout metro station PG', 'Blue line HSR PG']
    },
    {
        id: 'metro-central-silk-board',
        slug: 'central-silk-board-metro',
        name: 'Central Silk Board Metro Station',
        line: 'Yellow',
        locality: 'hsr-layout',
        coordinates: { latitude: 12.9165, longitude: 77.6206 },
        isOperational: true,
        description: 'Operational Namma Metro Yellow Line station at Central Silk Board Junction serving Koramangala, HSR Layout, BTM Layout, and Hosur Road commuters.',
        keywords: ['PG near Central Silk Board metro', 'Silk Board metro station PG', 'Yellow line Silk Board PG']
    },
    {
        id: 'metro-btm-layout',
        slug: 'btm-layout-metro',
        name: 'BTM Layout Metro Station',
        line: 'Yellow',
        locality: 'btm',
        coordinates: { latitude: 12.9166, longitude: 77.6083 },
        isOperational: true,
        description: 'Operational Namma Metro Yellow Line station serving BTM Layout and nearby South Bangalore neighbourhoods including Koramangala.',
        keywords: ['PG near BTM Layout metro', 'BTM Layout metro station PG', 'Yellow line BTM PG']
    },
    {
        id: 'metro-ibbalur',
        slug: 'ibbalur-metro',
        name: 'Ibbalur Metro Station',
        line: 'Blue',
        locality: 'bellandur',
        coordinates: { latitude: 12.9234, longitude: 77.6698 },
        isOperational: false,
        description: 'Upcoming Blue Line ORR metro station at Ibbalur junction serving Sarjapur Road and Bellandur intersection.',
        keywords: ['PG near Ibbalur metro', 'Sarjapur road junction metro PG', 'Bellandur ORR metro PG']
    },
    {
        id: 'metro-bellandur',
        slug: 'bellandur-metro',
        name: 'Bellandur Metro Station',
        line: 'Blue',
        locality: 'bellandur',
        coordinates: { latitude: 12.9315, longitude: 77.6845 },
        isOperational: false,
        description: 'Upcoming Blue Line ORR metro station serving RMZ Ecospace, Intel, and Bellandur tech park corridor.',
        keywords: ['PG near Bellandur metro station', 'RMZ Ecospace metro PG', 'ORR Bellandur metro PG']
    },
    {
        id: 'metro-kadubeesanahalli',
        slug: 'kadubeesanahalli-metro',
        name: 'Kadubeesanahalli Metro Station',
        line: 'Blue',
        locality: 'kadubeesanahalli',
        coordinates: { latitude: 12.9385, longitude: 77.6954 },
        isOperational: false,
        description: 'Upcoming Blue Line ORR metro station serving Embassy TechVillage, JP Morgan, and Kadubeesanahalli IT corridor.',
        keywords: ['PG near Kadubeesanahalli metro', 'Embassy TechVillage metro PG', 'Kadubeesanahalli ORR metro PG']
    },
    {
        id: 'metro-bommanahalli',
        slug: 'bommanahalli-metro',
        name: 'Bommanahalli Metro Station',
        line: 'Yellow',
        locality: 'bommanahalli',
        coordinates: { latitude: 12.9006, longitude: 77.6247 },
        isOperational: true,
        description: 'Elevated Namma Metro Yellow Line station on Hosur Road (NH 44) serving Bommanahalli, Roopena Agrahara, Hosapalya, and Hongasandra.',
        keywords: ['PG near Bommanahalli metro station', 'Yellow line metro PG Bommanahalli', 'PG near Hosur Road metro']
    },
    {
        id: 'metro-marathahalli',
        slug: 'marathahalli-metro',
        name: 'Marathahalli Metro Station',
        line: 'Blue',
        locality: 'marathahalli',
        coordinates: { latitude: 12.9567, longitude: 77.7012 },
        isOperational: false,
        description: 'Upcoming Blue Line ORR metro station at Marathahalli Bridge junction connecting airport corridor and Outer Ring Road.',
        keywords: ['PG near Marathahalli metro station', 'Marathahalli bridge metro PG', 'ORR Marathahalli metro PG']
    },
    {
        id: 'metro-jp-nagar',
        slug: 'jp-nagar-metro',
        name: 'J.P. Nagar Metro Station',
        line: 'Green',
        locality: 'jp-nagar',
        coordinates: { latitude: 12.9074, longitude: 77.5731 },
        isOperational: true,
        description: 'Operational Namma Metro Green Line station along Kanakapura Road serving JP Nagar Phases 1, 2, 6, and Sarakki with direct connectivity toward Jayanagar and Majestic.',
        keywords: ['PG near JP Nagar metro station', 'Green line metro PG JP Nagar', 'PG near Kanakapura Road metro']
    },
    {
        id: 'metro-rv-road',
        slug: 'rv-road-metro',
        name: 'Rashtreeya Vidyalaya Road Metro Station',
        line: 'Green',
        locality: 'jp-nagar',
        coordinates: { latitude: 12.9214, longitude: 77.5801 },
        isOperational: true,
        description: 'Operational Namma Metro Green Line station and Yellow Line interchange serving South Bangalore commuters near JP Nagar and Jayanagar.',
        keywords: ['PG near RV Road metro station', 'Green and Yellow line interchange PG', 'PG near JP Nagar Jayanagar metro']
    },
    {
        id: 'metro-jp-nagar-4th-phase',
        slug: 'jp-nagar-4th-phase-metro',
        name: 'JP Nagar 4th Phase Metro Station',
        line: 'Pink',
        locality: 'jp-nagar',
        coordinates: { latitude: 12.9077, longitude: 77.5993 },
        isOperational: false,
        description: 'Under-construction Namma Metro Pink Line station along Bannerghatta Road planned to serve JP Nagar Phases 3, 4, and 5.',
        keywords: ['PG near JP Nagar 4th Phase metro', 'Pink line metro PG JP Nagar', 'PG near Bannerghatta Road metro']
    },
    {
        id: 'metro-jayanagar',
        slug: 'jayanagar-metro',
        name: 'Jayanagar Metro Station',
        line: 'Green',
        locality: 'jayanagar',
        coordinates: { latitude: 12.9295, longitude: 77.5801 },
        isOperational: true,
        description: 'Operational Namma Metro Green Line station along RV Road serving Jayanagar 3rd, 4th, and 5th Blocks with direct connectivity toward Majestic and South Bangalore.',
        keywords: ['PG near Jayanagar metro station', 'Green line metro PG Jayanagar', 'PG near Jayanagar 4th Block metro']
    },
    {
        id: 'metro-south-end-circle',
        slug: 'south-end-circle-metro',
        name: 'South End Circle Metro Station',
        line: 'Green',
        locality: 'jayanagar',
        coordinates: { latitude: 12.9383, longitude: 77.5801 },
        isOperational: true,
        description: 'Operational Namma Metro Green Line station serving Jayanagar 1st, 2nd, and 3rd Blocks, Basavanagudi, and surrounding college stretches.',
        keywords: ['PG near South End Circle metro', 'Green line metro PG Jayanagar', 'PG near South End Circle Bangalore']
    },
    {
        id: 'metro-indiranagar',
        slug: 'indiranagar-metro',
        name: 'Indiranagar Metro Station',
        line: 'Purple',
        locality: 'indiranagar',
        coordinates: { latitude: 12.9784, longitude: 77.6386 },
        isOperational: true,
        description: 'Operational Namma Metro Purple Line station on CMH Road serving Indiranagar 100 Feet Road, 12th Main Road, and HAL 2nd Stage with direct connectivity toward MG Road and Whitefield.',
        keywords: ['PG near Indiranagar metro station', 'Purple line metro PG Indiranagar', 'PG near CMH Road metro']
    },
    {
        id: 'metro-halasuru',
        slug: 'halasuru-metro',
        name: 'Halasuru Metro Station',
        line: 'Purple',
        locality: 'indiranagar',
        coordinates: { latitude: 12.9765, longitude: 77.6267 },
        isOperational: true,
        description: 'Operational Namma Metro Purple Line station serving western Indiranagar, Halasuru, and Old Madras Road commuters.',
        keywords: ['PG near Halasuru metro station', 'Purple line metro PG Indiranagar', 'PG near Halasuru Bangalore']
    },
    {
        id: 'metro-sv-road',
        slug: 'sv-road-metro',
        name: 'Swami Vivekananda Road Metro Station',
        line: 'Purple',
        locality: 'indiranagar',
        coordinates: { latitude: 12.9859, longitude: 77.6449 },
        isOperational: true,
        description: 'Operational Namma Metro Purple Line station on Old Madras Road serving eastern Indiranagar, CV Raman Nagar, and commuters heading toward Baiyappanahalli and Whitefield.',
        keywords: ['PG near Swami Vivekananda Road metro', 'SV Road metro PG Indiranagar', 'Purple line metro PG Old Madras Road']
    },
    {
        id: 'metro-trinity',
        slug: 'trinity-metro',
        name: 'Trinity Metro Station',
        line: 'Purple',
        locality: 'halasuru',
        coordinates: { latitude: 12.9730, longitude: 77.6170 },
        isOperational: true,
        description: 'Operational Namma Metro Purple Line station at Trinity Circle serving Halasuru, MG Road, 1 MG – Lido Mall, and Central Bangalore commuters.',
        keywords: ['PG near Trinity metro station', 'Purple line metro PG Halasuru', 'PG near Trinity Circle MG Road']
    },
    {
        id: 'metro-hebbal',
        slug: 'hebbal-metro',
        name: 'Hebbal Metro Station',
        line: 'Blue',
        locality: 'hebbal',
        coordinates: { latitude: 13.0358, longitude: 77.5970 },
        isOperational: false,
        description: 'Under-construction Namma Metro Blue Line (Airport corridor) station planned near Hebbal Flyover along Bellary Road (NH 44) and Outer Ring Road.',
        keywords: ['PG near Hebbal metro station', 'Blue line airport metro PG Hebbal', 'PG near Hebbal Flyover']
    }
];

/**
 * Get a metro station by its slug.
 */
export function getMetroStationBySlug(slug: string): MetroStation | undefined {
    return METRO_STATIONS.find((station) => station.slug === slug);
}

/**
 * Get a metro station by its ID.
 */
export function getMetroStationById(id: string): MetroStation | undefined {
    return METRO_STATIONS.find((station) => station.id === id);
}

/**
 * Get metro stations by locality slug.
 */
export function getMetroStationsByLocality(localitySlug: string): MetroStation[] {
    return METRO_STATIONS.filter((station) => station.locality === localitySlug);
}

/**
 * Get all metro stations in the SEO data layer.
 */
export function getAllMetroStations(): MetroStation[] {
    return METRO_STATIONS;
}
