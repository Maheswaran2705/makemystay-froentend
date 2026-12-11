import { BLOG_POSTS } from '@/data/blogPosts';
import { SITE_URL } from '@/lib/siteConfig';

export const revalidate = 3600;

const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS feed of blog posts and the monthly Rent Index, so feed readers and AI tools can spot new pages. */
export function GET() {
    const base = SITE_URL.replace(/\/+$/, '');
    const posts = [...BLOG_POSTS]
        .map((p) => ({ ...p, date: p.updatedAt ?? p.publishedAt }))
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 50);
    const now = new Date();
    const items = [
        `<item><title>Bangalore PG Rent Index</title><link>${base}/reports</link><guid isPermaLink="false">${base}/reports#${now.getUTCFullYear()}-${now.getUTCMonth() + 1}</guid><pubDate>${now.toUTCString()}</pubDate><description>Median PG rent in Bangalore by locality, computed monthly from live MakeMyStay listings.</description></item>`,
        ...posts.map(
            (p) =>
                `<item><title>${esc(p.title)}</title><link>${base}/blog/${p.slug}</link><guid>${base}/blog/${p.slug}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`,
        ),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>MakeMyStay — PGs and rentals in Bangalore</title><link>${base}</link><atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml"/><description>Rent data and guides for PGs, coliving and flats in Bangalore.</description><language>en-in</language>${items.join('')}</channel></rss>`;
    return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
