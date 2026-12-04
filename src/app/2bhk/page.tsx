import type { Metadata } from 'next';
import { pageSeoToMetadata } from '@/lib/nextMetadata';
import { build2BhkSEO } from '@/lib/seo';
import Properties from '@/views/Properties';
import { fetchLocalityRentPropertiesByTypeServer } from '@/lib/server/fetchPropertiesServer';

export const metadata: Metadata = pageSeoToMetadata(build2BhkSEO());

export const dynamic = 'force-dynamic';

export default async function Page() {
  // Server-render the listings so search engines see them (not just the browser).
  let initialProperties;
  try {
    initialProperties = (await fetchLocalityRentPropertiesByTypeServer('Bangalore', '2BHK')).items.slice(0, 24);
  } catch {
    initialProperties = undefined;
  }
  return <Properties key="2bhk" initialTypeFilter="2BHK" initialCity="Bangalore" pageTitle="2 BHK Properties in Bangalore" pageSubtitle="Ideal spaces for small families" initialProperties={initialProperties} />;
}
