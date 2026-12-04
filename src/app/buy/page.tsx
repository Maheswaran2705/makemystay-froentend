import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { listingsPageSeo } from '@/lib/seo';
import Properties from '@/views/Properties';
import { fetchPropertiesServer } from '@/lib/server/fetchPropertiesServer';

export const metadata: Metadata = pageSeoToMetadata(listingsPageSeo({
    pathname: '/buy',
    pageTitle: 'Homes to buy in Bangalore',
    pageSubtitle: 'Residential flats and houses listed for sale in Bangalore',
    category: 'buy',
    cityLabel: 'Bangalore',
}));

export const dynamic = 'force-dynamic';

export default async function Page() {
  // Server-render the listings so search engines see them (not just the browser).
  let res;
  try {
    res = await fetchPropertiesServer({ category: 'buy', city: 'Bangalore', is_available: true, limit: 24, sort_by: 'newest' });
  } catch {
    res = undefined;
  }
  return <Properties key="buy" initialCategory="buy" initialCity="Bangalore" pageTitle="Homes to buy in Bangalore" pageSubtitle="Residential flats and homes for sale in Bangalore, with transparent pricing." initialProperties={res?.items} initialTotalCount={res?.total} initialPropertyCounts={res?.propertyCounts} />;
}
