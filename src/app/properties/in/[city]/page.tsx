import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { resolveCityListingsMetadata } from '@/lib/routeMetadata';
import { applyQueryNoindex } from '@/lib/nextMetadata';

const VALID_CITIES = new Set(['bangalore', 'bengaluru', 'hyderabad', 'pune']);

type PageProps = {
    params: Promise<{ city: string }>;
    searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
    const { city } = await params;
    if (!VALID_CITIES.has((city || '').toLowerCase())) notFound();
    const sp = searchParams ? await searchParams : undefined;
    return applyQueryNoindex(resolveCityListingsMetadata(city, 'all'), sp);
}

export const dynamic = 'force-dynamic';

import { FEATURED_LISTINGS_BANNER } from '@/data/featuredLaunch';
import {
    fetchLocationAvailabilityServer,
    fetchPropertiesServer,
    fetchPropertyByIdServer,
} from '@/lib/server/fetchPropertiesServer';
import Properties from '@/views/Properties';
export default async function Page({ params }: PageProps) {
  const { city } = await params;
  if (!VALID_CITIES.has((city || '').toLowerCase())) notFound();
  const normalizedCity = city.toLowerCase();
  const apiCitySlug = normalizedCity === 'bengaluru' ? 'bangalore' : normalizedCity;
  const isBangalore = apiCitySlug === 'bangalore';

  const [listRes, initialFeaturedProperty, initialLocationAvailability] = await Promise.all([
    fetchPropertiesServer({
      city: apiCitySlug,
      sort_by: 'newest',
      is_available: true,
      skip: 0,
      limit: 24,
    }).catch(() => null),
    isBangalore
      ? fetchPropertyByIdServer(FEATURED_LISTINGS_BANNER.propertyId)
      : Promise.resolve(null),
    fetchLocationAvailabilityServer(apiCitySlug, 8000, true),
  ]);

  const t = city ? city.charAt(0).toUpperCase() + city.slice(1) : '';
  return (
    <Properties
      key={`all-${city}`}
      initialCategory="all"
      initialCity={city}
      pageTitle={`Properties in ${t}`}
      pageSubtitle={`Explore verified homes in ${t}`}
      initialProperties={listRes?.items}
      initialTotalCount={listRes?.total}
      initialPropertyCounts={listRes?.propertyCounts}
      initialFeaturedProperty={initialFeaturedProperty}
      initialLocationAvailability={initialLocationAvailability}
    />
  );
}
