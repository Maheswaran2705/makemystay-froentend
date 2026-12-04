import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { build1BhkSEO } from '@/lib/seo';
import Properties from '@/views/Properties';
import { fetchLocalityRentPropertiesByTypeServer } from '@/lib/server/fetchPropertiesServer';

export const metadata: Metadata = pageSeoToMetadata(build1BhkSEO());

export const dynamic = 'force-dynamic';

export default async function Page() {
  // Server-render the listings so search engines see them (not just the browser).
  let initialProperties;
  try {
    initialProperties = (await fetchLocalityRentPropertiesByTypeServer('Bangalore', '1BHK')).items.slice(0, 24);
  } catch {
    initialProperties = undefined;
  }
  return <Properties key="1bhk" initialTypeFilter="1BHK" initialCity="Bangalore" pageTitle="1 BHK Properties in Bangalore" pageSubtitle="Perfect homes for singles and couples" initialProperties={initialProperties} />;
}
