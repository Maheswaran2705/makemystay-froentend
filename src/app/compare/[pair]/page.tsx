import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocalityComparison } from '@/data/localityComparisons';
import { resolveComparisonMetadata } from '@/lib/routeMetadata';
import LocalityComparePage from '@/views/LocalityComparePage';
import { loadComparisonAnswer } from '@/lib/server/pgMarketFacts';

export const revalidate = 3600;

type PageProps = { params: Promise<{ pair: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { pair } = await params;
    return resolveComparisonMetadata(pair);
}

export default async function ComparePairPage({ params }: PageProps) {
    const { pair } = await params;
    const cmp = getLocalityComparison((pair || '').toLowerCase());
    if (!cmp) {
        notFound();
    }
    const liveAnswer = await loadComparisonAnswer(cmp.left, cmp.right);
    return <LocalityComparePage liveAnswer={liveAnswer} />;
}
