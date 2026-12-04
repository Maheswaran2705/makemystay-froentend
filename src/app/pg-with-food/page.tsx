import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { pgFeatureLandingSeo } from '@/lib/seo';
import { foodAnswer, loadBangalorePgListings } from '@/lib/server/pgMarketFacts';
import { PgFeatureLandingView } from '@/views/PgFeatureLandingPage';

export const metadata: Metadata = pageSeoToMetadata(pgFeatureLandingSeo('food'));

export const dynamic = 'force-dynamic';

export default async function PgWithFoodPage() {
    const listings = await loadBangalorePgListings();
    const liveAnswer = foodAnswer(listings);
    return <PgFeatureLandingView liveAnswer={liveAnswer} />;
}
