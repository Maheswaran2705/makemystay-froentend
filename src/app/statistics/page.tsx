import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { buildStatisticsPageSEO } from '@/lib/seo';
import ResearchHub from '@/views/ResearchHub';

export const metadata: Metadata = pageSeoToMetadata(buildStatisticsPageSEO());

export const revalidate = 3600;

export default async function StatisticsPage() {
    return <ResearchHub kind="statistics" />;
}
