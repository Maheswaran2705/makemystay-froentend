import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { buildReportsPageSEO } from '@/lib/seo';
import ResearchHub from '@/views/ResearchHub';

export const metadata: Metadata = pageSeoToMetadata(buildReportsPageSEO());

export const revalidate = 3600;

export default async function ReportsPage() {
    return <ResearchHub kind="reports" />;
}
