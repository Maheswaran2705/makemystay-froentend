import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { plotBangaloreHubSeo } from '@/lib/seo';
import Properties from '@/views/Properties';
import { fetchPropertiesServer } from '@/lib/server/fetchPropertiesServer';

export const metadata: Metadata = pageSeoToMetadata(plotBangaloreHubSeo());

export const dynamic = 'force-dynamic';

export default async function Page() {
  // Server-render the listings so search engines see them (not just the browser).
  let res;
  try {
    res = await fetchPropertiesServer({ category: 'plot', city: 'Bangalore', is_available: true, limit: 24, sort_by: 'newest' });
  } catch {
    res = undefined;
  }
  return <Properties key="plots" initialCategory="plot" initialCity="Bangalore" pageTitle="Plots in Bangalore" pageSubtitle="Residential land and plot listings across Bangalore, with area and budget filters." initialProperties={res?.items} initialTotalCount={res?.total} initialPropertyCounts={res?.propertyCounts} />;
}
