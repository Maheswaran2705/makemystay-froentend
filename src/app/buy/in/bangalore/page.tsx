import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { buyBangaloreHubSeo } from '@/lib/seo';
import Properties from '@/views/Properties';
import { fetchPropertiesServer } from '@/lib/server/fetchPropertiesServer';

export const metadata: Metadata = pageSeoToMetadata(buyBangaloreHubSeo());

export const dynamic = 'force-dynamic';

export default async function Page() {
  // Server-render the listings so search engines see them (not just the browser).
  let res;
  try {
    res = await fetchPropertiesServer({ category: 'buy', city: 'Bangalore', is_available: true, limit: 24, sort_by: 'newest' });
  } catch {
    res = undefined;
  }
  return <Properties key="buy-bangalore" initialCategory="buy" initialCity="Bangalore" pageTitle="Buy Property in Bangalore" pageSubtitle="Find verified apartments and homes for sale in Bangalore" initialProperties={res?.items} initialTotalCount={res?.total} initialPropertyCounts={res?.propertyCounts} />;
}
