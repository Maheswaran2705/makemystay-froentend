import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { pgFeatureLandingSeo } from '@/lib/seo';
import { genderCityAnswer, loadBangalorePgListings } from '@/lib/server/pgMarketFacts';
import { RENT_INDEX_LOCALITIES } from '@/lib/server/pgRentIndex';
import { propertyMatchesPgGenderFilter } from '@/lib/propertySeoUtils';
import { PgFeatureLandingView } from '@/views/PgFeatureLandingPage';

export const metadata: Metadata = pageSeoToMetadata(pgFeatureLandingSeo('girls'));

export const dynamic = 'force-dynamic';

export default async function PgGirlsPage() {
    const listings = await loadBangalorePgListings();
    const liveAnswer = genderCityAnswer(listings, 'female', RENT_INDEX_LOCALITIES);
    // Server-render the first listings so the page is not empty before JavaScript runs.
    const initialProperties = listings.filter((p) => propertyMatchesPgGenderFilter(p, 'female')).slice(0, 24);
    return <PgFeatureLandingView liveAnswer={liveAnswer} areaLinks={liveAnswer?.areaLinks} initialProperties={initialProperties} />;
}
