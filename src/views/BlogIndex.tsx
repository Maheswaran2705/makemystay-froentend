'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/lib/navigation';
import { Clock, Calendar, ArrowRight, BookOpen, Search, Sparkles, MapPin } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SEOHead } from '@/components/seo/SEOHead';
import { JsonLd } from '@/components/seo/JsonLd';
import { BLOG_POSTS, type BlogPost } from '@/data/blogPosts';
import { buildPageSEO } from '@/lib/seo';
import { SITE_URL } from '@/lib/siteConfig';
import { buildBreadcrumbSchema } from '@/lib/schema';
import {
    BLOG_FILTER_CATEGORIES,
    type BlogFilterCategory,
    getBlogCategoryStyle,
    getBlogCoverImage,
    handleBlogCoverImageError,
} from '@/lib/blogAssets';

const FEATURED_SLUG = 'pg-in-bangalore-guide';

const TOPIC_HUBS = [
    { label: 'PG in Bangalore', path: '/pg/bangalore' },
    { label: 'Flats for rent', path: '/flats-in-bangalore' },
    { label: 'Rent in Whitefield', path: '/rent/whitefield' },
    { label: 'Rent in HSR', path: '/rent/hsr-layout' },
    { label: 'Plots in Bangalore', path: '/plots' },
] as const;

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function BlogIndex() {
    const [activeCategory, setActiveCategory] = useState<BlogFilterCategory>('All');
    const [searchQuery, setSearchQuery] = useState('');

    const helmet = buildPageSEO({
        title: 'Guides & Insights — PG & Rent in Bangalore (2026)',
        description:
            `${BLOG_POSTS.length}+ expert guides on PG in Bangalore, area-wise rent, legal checklists, safety, and verified rentals — updated for 2026.`,
        path: '/blog',
    });

    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
    ]);

    const itemListSchema = useMemo(
        () => ({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'MakeMyStay Guides & Insights',
            description: helmet.description,
            numberOfItems: BLOG_POSTS.length,
            itemListElement: BLOG_POSTS.map((post, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                url: `${SITE_URL}/blog/${post.slug}`,
                name: post.title,
            })),
        }),
        [helmet.description],
    );

    const filteredPosts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return BLOG_POSTS.filter((post) => {
            const catOk =
                activeCategory === 'All' ||
                (post.category ?? 'Guides') === activeCategory;
            if (!catOk) return false;
            if (!q) return true;
            const haystack = [post.title, post.description, post.category, post.slug]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return haystack.includes(q);
        }).sort(
            (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
        );
    }, [activeCategory, searchQuery]);

    const featuredPost =
        filteredPosts.find((p) => p.slug === FEATURED_SLUG) ??
        filteredPosts[0] ??
        BLOG_POSTS[0];

    const gridPosts = filteredPosts.filter((p) => p.slug !== featuredPost?.slug);
    const editorsPicks = gridPosts.slice(0, 3);
    const restPosts = gridPosts.slice(3);

    return (
        <div className="min-h-screen bg-page text-ink font-sans flex flex-col overflow-x-hidden">
            <SEOHead {...helmet} />
            <JsonLd data={breadcrumbSchema} id="blog-index-breadcrumb-schema" />
            <JsonLd data={itemListSchema} id="blog-index-itemlist-schema" />
            <Navbar />

            <main id="main-content" className="flex-grow pt-16 sm:pt-20">
                {/* Hero */}
                <section className="border-b border-line bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-24">
                        <div className="max-w-3xl">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blush-100 border border-line text-red text-xs font-semibold mb-6">
                                <Sparkles className="w-3.5 h-3.5" />
                                {BLOG_POSTS.length} guides · Bangalore 2026
                            </span>
                            <h1 className="type-h1 text-ink">
                                Guides &amp; <span className="text-red">insights</span>
                            </h1>
                            <p className="mt-5 text-lg md:text-xl text-slate leading-relaxed max-w-2xl">
                                Practical guides on PG rent, Bangalore areas, rental agreements and
                                moving to the city — written to help you choose the right place to live.
                            </p>
                        </div>

                        <div className="mt-10 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
                            <div className="relative max-w-xl w-full">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate" />
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search guides, areas, PG, rent…"
                                    className="w-full pl-12 pr-4 py-3.5 rounded-[var(--radius-pdp)] border border-line bg-page text-ink placeholder:text-slate focus:outline-none focus:ring-2 focus:ring-red/25 focus:border-red"
                                />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {TOPIC_HUBS.map((hub) => (
                                    <Link
                                        key={hub.path}
                                        to={hub.path}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-ink bg-white border border-line hover:border-red hover:text-red transition-colors"
                                    >
                                        <MapPin className="w-3 h-3" />
                                        {hub.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Sticky filters */}
                <div className="sticky top-[56px] z-30 border-b border-line bg-white/95 backdrop-blur-sm">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2 overflow-x-auto no-scrollbar">
                        {BLOG_FILTER_CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                                    activeCategory === cat
                                        ? 'bg-blush-100 border-red text-red'
                                        : 'bg-white border-line text-slate hover:bg-blush-100 hover:text-ink'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                    {filteredPosts.length === 0 ? (
                        <div className="py-24 text-center">
                            <BookOpen className="w-12 h-12 text-slate mx-auto mb-4" />
                            <p className="text-slate font-medium">No guides match your filters.</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setActiveCategory('All');
                                }}
                                className="mt-4 text-sm font-semibold text-red hover:underline"
                            >
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <div>
                            {featuredPost && (
                                <FeaturedCard post={featuredPost} className="mb-14" />
                            )}

                            {editorsPicks.length > 0 && (
                                <section className="mb-14">
                                    <div className="flex items-end justify-between gap-4 mb-6">
                                        <div>
                                            <h2 className="font-heading text-2xl font-bold text-ink">
                                                Editor&apos;s picks
                                            </h2>
                                            <p className="text-slate text-sm mt-1">
                                                High-intent reads for movers and operators
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid md:grid-cols-3 gap-6">
                                        {editorsPicks.map((post) => (
                                            <BlogCard
                                                key={post.slug}
                                                post={post}
                                                compact
                                            />
                                        ))}
                                    </div>
                                </section>
                            )}

                            {restPosts.length > 0 && (
                                <section>
                                    <div className="flex items-end justify-between gap-4 mb-8">
                                        <div>
                                            <h2 className="font-heading text-2xl font-bold text-ink">
                                                All articles
                                            </h2>
                                            <p className="text-slate text-sm mt-1 tabular-nums">
                                                {filteredPosts.length} guide
                                                {filteredPosts.length === 1 ? '' : 's'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {restPosts.map((post) => (
                                            <BlogCard key={post.slug} post={post} />
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>
                    )}

                    {/* CTA */}
                    <section className="mt-20 rounded-[var(--radius-pdp)] bg-red-800 p-8 md:p-14 border border-champagne/30">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
                            <div>
                                <BookOpen className="w-10 h-10 text-champagne mb-4" />
                                <h2 className="font-heading text-2xl md:text-3xl font-bold text-white mb-3">
                                    Ready to shortlist your stay?
                                </h2>
                                <p className="text-red-subtitle max-w-lg leading-relaxed">
                                    Browse verified PG and rent listings in Bangalore with zero brokerage
                                    and transparent pricing.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                                <Link
                                    to="/pg/bangalore"
                                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-[10px] bg-red hover:bg-red-hover text-white font-semibold transition-colors"
                                >
                                    Explore PG in Bangalore
                                </Link>
                                <Link
                                    to="/properties"
                                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-[10px] border border-white text-white font-semibold hover:bg-white/10 transition-colors"
                                >
                                    All properties
                                </Link>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}

function FeaturedCard({ post, className = '' }: { post: BlogPost; className?: string }) {
    const cover = getBlogCoverImage(post);
    const style = getBlogCategoryStyle(post.category);

    return (
        <div className={className}>
            <Link
                to={`/blog/${post.slug}`}
                className="group block overflow-hidden rounded-[var(--radius-pdp)] bg-white border border-line hover:border-ink/40 transition-colors"
            >
                <div className="grid lg:grid-cols-2 gap-0">
                    <div className="aspect-[16/10] lg:aspect-auto lg:min-h-[340px] relative overflow-hidden bg-blush-100">
                        <img
                            src={cover}
                            alt={post.imageAlt || post.title}
                            className="absolute inset-0 w-full h-full object-cover"
                            loading="eager"
                            onError={handleBlogCoverImageError}
                        />
                        <div className="absolute top-5 left-5 flex gap-2">
                            <span className="px-3 py-1 rounded-full bg-red text-white text-xs font-semibold">
                                Featured
                            </span>
                            <span
                                className={`px-3 py-1 rounded-full border text-xs font-semibold ${style.pill}`}
                            >
                                {post.category ?? 'Guides'}
                            </span>
                        </div>
                    </div>
                    <div className="p-8 lg:p-12 flex flex-col justify-center">
                        <div className="flex items-center gap-3 text-slate text-sm mb-4">
                            <Calendar className="w-4 h-4" />
                            {formatDate(post.publishedAt)}
                            <span className="w-1 h-1 rounded-full bg-line" />
                            <Clock className="w-4 h-4" />
                            {post.readTimeMin} min read
                        </div>
                        <h2 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-ink mb-4 group-hover:text-red transition-colors leading-tight">
                            {post.title}
                        </h2>
                        <p className="text-slate text-base md:text-lg leading-relaxed line-clamp-3 mb-8">
                            {post.description}
                        </p>
                        <span className="inline-flex items-center text-red font-semibold group-hover:underline underline-offset-4 gap-2 transition-colors">
                            Read full guide
                            <ArrowRight className="w-5 h-5" />
                        </span>
                    </div>
                </div>
            </Link>
        </div>
    );
}

function BlogCard({
    post,
    compact = false,
}: {
    post: BlogPost;
    compact?: boolean;
}) {
    const cover = getBlogCoverImage(post);
    const style = getBlogCategoryStyle(post.category);

    return (
        <article>
            <Link
                to={`/blog/${post.slug}`}
                className="group flex flex-col h-full bg-white rounded-[var(--radius-pdp)] border border-line overflow-hidden hover:border-ink/40 transition-colors"
            >
                <div
                    className={`relative overflow-hidden bg-blush-100 ${compact ? 'aspect-[16/11]' : 'aspect-[16/10]'}`}
                >
                    <img
                        src={cover}
                        alt={post.imageAlt || post.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={handleBlogCoverImageError}
                    />
                    <div className="absolute top-4 left-4">
                        <span
                            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold bg-white/95 ${style.pill}`}
                        >
                            {post.category ?? 'Guides'}
                        </span>
                    </div>
                </div>
                <div className={`flex flex-col flex-grow ${compact ? 'p-5' : 'p-6'}`}>
                    <div className="flex items-center gap-2 text-slate text-xs mb-3">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(post.publishedAt)}
                        <span className="text-line">·</span>
                        <Clock className="w-3.5 h-3.5" />
                        {post.readTimeMin} min
                    </div>
                    <h3
                        className={`font-heading font-bold text-ink mb-2 group-hover:text-red transition-colors leading-snug ${
                            compact ? 'text-lg' : 'text-xl'
                        }`}
                    >
                        {post.title}
                    </h3>
                    <p className="text-slate text-sm line-clamp-3 flex-grow mb-4">
                        {post.description}
                    </p>
                    <span className="inline-flex items-center text-sm font-semibold text-red group-hover:underline underline-offset-4 transition-colors">
                        Read article
                        <ArrowRight className="ml-1.5 w-4 h-4" />
                    </span>
                </div>
            </Link>
        </article>
    );
}
