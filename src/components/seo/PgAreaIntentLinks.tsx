import { Link } from '@/lib/navigation';
import { COLIVING_AREA_SLUGS, colivingPath } from '@/lib/coliving';

interface PgAreaIntentLinksProps {
    /** Canonical locality slug, e.g. "hsr-layout" */
    slug: string;
    /** Display name, e.g. "HSR Layout" */
    name: string;
}

const chipClass =
    'inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-brand-red/40 hover:text-brand-red';

/**
 * Crawlable links from an area page to its indexable gender sub-pages, shown above the listings.
 * Search Console shows many "ladies/gents pg in {area}" queries landing on /pg/{area} with ~0 clicks;
 * these links send that demand (and Google) to /pg-for-girls-in-{area} and /pg-for-boys-in-{area}.
 */
export function PgAreaIntentLinks({ slug, name }: PgAreaIntentLinksProps) {
    if (!slug || slug === 'bangalore') return null;
    return (
        <nav className="mt-4 flex flex-wrap items-center gap-2" aria-label={`Browse PGs in ${name}`}>
            <span className="text-sm font-medium text-slate-500">Browse:</span>
            <Link to={`/pg-for-girls-in-${slug}`} className={chipClass}>
                Girls / ladies PG in {name}
            </Link>
            <Link to={`/pg-for-boys-in-${slug}`} className={chipClass}>
                Boys / gents PG in {name}
            </Link>
            {COLIVING_AREA_SLUGS.has(slug) && (
                <Link to={colivingPath(slug)} className={chipClass}>
                    Coliving in {name}
                </Link>
            )}
        </nav>
    );
}
