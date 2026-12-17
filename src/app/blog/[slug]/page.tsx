import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { generateProgrammaticBlogPost, getProgrammaticBlogSlugs, resolveBlogInputFromSlug, resolveHubNameAndData } from '@/lib/blog';
import { getBlogPost } from '@/data/blogPosts';
import { resolveBlogSlugMetadata } from '@/lib/routeMetadata';
import BlogPostView, { type TopPlace } from '@/views/BlogPost';
import { fetchPropertiesServer } from '@/lib/server/fetchPropertiesServer';
import { getPropertyDetailPath } from '@/lib/propertyRouting';
import { depositNoticeAnswer, loadBangalorePgListings } from '@/lib/server/pgMarketFacts';

/** Posts that get a live, data-backed answer block from current listings. */
const LIVE_ANSWER_POSTS: Record<string, (list: Awaited<ReturnType<typeof loadBangalorePgListings>>) => ReturnType<typeof depositNoticeAnswer>> = {
    'pg-deposits-notice-period-guide': depositNoticeAnswer,
};

type PageProps = { params: Promise<{ slug: string }> };

/** Top 5 live PGs for a location blog, so readers see the best options without scrolling the guide. */
async function loadTopPlaces(slug: string): Promise<{ area: string; places: TopPlace[] } | null> {
    const input = resolveBlogInputFromSlug(slug);
    if (!input || !input.localitySlug || input.techParkSlug) return null;
    const { hubName } = resolveHubNameAndData(input);
    try {
        const { items } = await fetchPropertiesServer({ category: 'pg', city: hubName, is_available: true, limit: 5 });
        if (items.length === 0) return null;
        return {
            area: hubName,
            places: items.slice(0, 5).map((p) => ({
                id: String(p.id),
                title: p.title,
                location: p.location,
                price: p.price,
                href: getPropertyDetailPath(p),
            })),
        };
    } catch {
        // API outage must never break the blog page.
        return null;
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    return resolveBlogSlugMetadata(slug);
}

export async function generateStaticParams() {
    const slugs = getProgrammaticBlogSlugs();
    return slugs.map((slug) => ({
        slug,
    }));
}

export const dynamicParams = true;
export const revalidate = 3600;

export default async function Page({ params }: PageProps) {
    const { slug } = await params;
    if (!slug || (!generateProgrammaticBlogPost(slug) && !getBlogPost(slug))) {
        notFound();
    }

    const builder = LIVE_ANSWER_POSTS[slug];
    const liveAnswer = builder ? builder(await loadBangalorePgListings()) : null;

    const top = await loadTopPlaces(slug);

    return <BlogPostView slug={slug} liveAnswer={liveAnswer} topPlaces={top?.places} topPlacesArea={top?.area} />;
}
