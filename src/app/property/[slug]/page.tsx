import type { Metadata } from 'next';
import { resolvePropertyPageMetadata } from '@/lib/propertyMetadata';
import { applyQueryNoindex } from '@/lib/nextMetadata';
import { getPropertyDetailPath } from '@/lib/propertyRouting';
import { notFound, permanentRedirect } from 'next/navigation';
import PropertyDetails from '@/views/PropertyDetails';

type PageProps = {
    params: Promise<{ slug: string }>;
    searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const sp = searchParams ? await searchParams : undefined;
    const meta = await resolvePropertyPageMetadata(slug);
    return applyQueryNoindex(meta, sp);
}

export const revalidate = 3600;

export default async function PropertyPage({ params }: PageProps) {
    const { slug } = await params;
    const param = (slug || '').toLowerCase();
    
    const { fetchPropertyAnySlugServer } = await import('@/lib/server/fetchPropertyById');
    const property = await fetchPropertyAnySlugServer(param);

    if (!property) {
        const { resolveMissingPropertyRedirect } = await import('@/lib/seoPropertyRedirects');
        const target = resolveMissingPropertyRedirect('property', param);
        if (target) {
            permanentRedirect(target);
        }
        notFound();
    }

    const canonicalPath = getPropertyDetailPath(property);
    if (`/property/${param}` !== canonicalPath) {
        permanentRedirect(canonicalPath);
    }

    // Live, listing-specific facts (price vs area, closest alternatives) rendered on the server.
    let areaContext = null;
    try {
        const { buildListingAreaContext } = await import('@/lib/server/listingAreaContext');
        areaContext = await buildListingAreaContext(property);
    } catch {
        areaContext = null;
    }

    return (
        <PropertyDetails
            initialProperty={property}
            slug={param}
            initialSimilar={areaContext?.similar}
            areaComparison={areaContext?.comparison ?? undefined}
        />
    );
}
