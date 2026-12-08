import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from '@/lib/navigation';
import type { HomeAreaTile } from '@/lib/homePageData';

interface BrowseByAreaProps {
    tiles: HomeAreaTile[];
}

function formatRent(n: number): string {
    return n >= 1000 ? `₹${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `₹${n}`;
}

function countLine(t: HomeAreaTile): string {
    const parts: string[] = [];
    if (t.pgCount > 0) parts.push(`${t.pgCount} ${t.pgCount === 1 ? 'PG' : 'PGs'}`);
    if (t.flatCount > 0) parts.push(`${t.flatCount} ${t.flatCount === 1 ? 'flat' : 'flats'}`);
    return parts.join(' · ');
}

/**
 * Homepage "Browse by area" — a bento grid of the busiest Bangalore neighbourhoods.
 * Every tile uses a real listing photo from that area and live counts / starting rent.
 */
export function BrowseByArea({ tiles }: BrowseByAreaProps) {
    if (tiles.length < 3) return null;
    const shown = tiles.slice(0, 9);

    return (
        <section aria-labelledby="browse-by-area-heading" className="py-14 md:py-20 bg-page">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 md:mb-9">
                    <div className="max-w-2xl">
                        <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-red">
                            <span className="h-px w-6 bg-red" aria-hidden="true" />
                            Explore Bangalore
                        </p>
                        <h2
                            id="browse-by-area-heading"
                            className="font-heading text-[28px] sm:text-4xl md:text-[2.6rem] font-bold leading-[1.1] tracking-tight text-ink"
                        >
                            Find your neighbourhood
                        </h2>
                        <p className="mt-2 text-sm md:text-base text-slate">
                            Pick an area to see live PGs and flats, with real photos and starting rents.
                        </p>
                    </div>
                    <Link
                        to="/pg/bangalore"
                        className="group inline-flex items-center gap-1.5 self-start sm:self-auto text-sm font-semibold text-ink hover:text-red transition-colors"
                    >
                        All areas
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </div>

                <ul className="grid grid-cols-2 lg:grid-cols-4 auto-rows-[170px] sm:auto-rows-[200px] lg:auto-rows-[210px] gap-3 sm:gap-4">
                    {shown.map((t, i) => {
                        const big = i === 0;
                        return (
                            <li key={t.slug} className={big ? 'col-span-2 row-span-2' : ''}>
                                <Link
                                    to={t.href}
                                    aria-label={`${t.name}: ${countLine(t)}${t.minPgRentInr ? `, PGs from ${formatRent(t.minPgRentInr)} a month` : ''}`}
                                    className="group relative block h-full w-full overflow-hidden rounded-[20px] bg-ink shadow-[0_8px_24px_-14px_rgba(26,20,22,0.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-18px_rgba(26,20,22,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2"
                                >
                                    <img
                                        src={t.photoUrl}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        width={big ? 800 : 400}
                                        height={big ? 800 : 400}
                                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 via-50% to-black/0"
                                    />

                                    {t.minPgRentInr !== null && (
                                        <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-ink backdrop-blur-sm tabular-nums">
                                            PGs from {formatRent(t.minPgRentInr)}
                                            <span className="font-medium text-slate">/mo</span>
                                        </span>
                                    )}

                                    <span
                                        aria-hidden="true"
                                        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink opacity-0 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-red group-hover:text-white group-focus-visible:opacity-100"
                                    >
                                        <ArrowUpRight className="h-4 w-4" />
                                    </span>

                                    <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-4 lg:p-5">
                                        {big && (
                                            <p className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">
                                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                                Most listings
                                            </p>
                                        )}
                                        <h3
                                            className={`font-heading font-bold leading-tight text-white ${
                                                big ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-base sm:text-lg lg:text-xl'
                                            }`}
                                        >
                                            {t.name}
                                        </h3>
                                        <p className={`mt-0.5 text-white/80 tabular-nums ${big ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}`}>
                                            {countLine(t)}
                                        </p>
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
