'use client';

import { ArrowUpRight, BadgeCheck, Heart, MapPin, Sparkles, Star, Utensils, Wifi } from 'lucide-react';
import type React from 'react';
import { Link } from '@/lib/navigation';

import { useWishlist } from '@/context/WishlistContext';
import { formatVerifiedDate } from '@/lib/freshness';
import { getPropertyDetailPath } from '@/lib/propertyRouting';
import { getQualifiedRatingSummary } from '@/lib/ratings';
import type { Property } from '@/types/api';

interface FeaturedProjectCardProps {
    property: Property;
    /** Kept for compatibility with callers; no longer shown as a coloured number badge. */
    rank?: number;
    featured?: boolean;
    /** Homepage new-launch slot — shows a "New" badge */
    launch?: boolean;
}

const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80';

/** Frosted chip used on top of the photo. */
function GlassChip({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md ring-1 ring-white/20 ${className}`}
        >
            {children}
        </span>
    );
}

/**
 * Homepage "Featured PGs" card: full-bleed photo with the name, area and price laid over a
 * dark gradient, small amenity chips, and a working wishlist heart.
 */
export function FeaturedProjectCard({ property, featured, launch }: FeaturedProjectCardProps) {
    const { isWishlisted, toggleWishlist } = useWishlist();
    const saved = isWishlisted(property.id);

    const detailHref = getPropertyDetailPath(property);
    const title = property.title || 'Untitled Property';
    const image = property.image || FALLBACK_IMAGE;
    const area = (property.location || '').split(',')[0].trim();
    const propertyType = property.type || '';
    const priceLabel = property.price && property.price.trim() ? property.price : '';
    const isMonthlyRent =
        property.category === 'pg' ||
        property.category === 'rent' ||
        ['pg', 'hostel'].includes((property.type || '').toLowerCase());
    const { showRating, rating, reviewCount } = getQualifiedRatingSummary(property);
    const verified = formatVerifiedDate(property.last_verified_at);
    const hasFood = Boolean(property.food);
    const hasWifi = Boolean(property.wifi);

    const onHeart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(property);
    };

    return (
        <Link
            to={detailHref}
            aria-label={`${title}${area ? `, ${area}` : ''}${priceLabel ? `, from ${priceLabel}` : ''}`}
            className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-ink shadow-[0_8px_24px_-12px_rgba(26,20,22,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-16px_rgba(26,20,22,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2 ${
                launch ? 'ring-2 ring-red' : ''
            }`}
        >
            <img
                src={image}
                alt=""
                width={480}
                height={600}
                decoding="async"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />

            {/* Readability gradient */}
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 via-45% to-black/5 transition-opacity duration-300"
            />

            {/* Top row: badges + heart */}
            <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                    {launch && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red px-2.5 py-1 text-[11px] font-semibold text-white">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            New
                        </span>
                    )}
                    {featured && !launch && <GlassChip>Featured</GlassChip>}
                    {propertyType && <GlassChip>{propertyType}</GlassChip>}
                    {showRating && (
                        <GlassChip>
                            <Star className="h-3 w-3 fill-amber-300 text-amber-300" aria-hidden="true" />
                            <span className="tabular-nums">
                                {rating.toFixed(1)} ({reviewCount})
                            </span>
                        </GlassChip>
                    )}
                </div>
                <button
                    type="button"
                    onClick={onHeart}
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
                    className={`group/heart flex h-9 w-9 shrink-0 items-center justify-center rounded-full backdrop-blur-md ring-1 transition-all active:scale-90 ${
                        saved ? 'bg-white ring-white' : 'bg-black/30 ring-white/30 hover:bg-white/90 hover:ring-white'
                    }`}
                >
                    <Heart
                        className={`h-4 w-4 transition-colors ${
                            saved ? 'fill-red text-red' : 'text-white group-hover/heart:text-red'
                        }`}
                        aria-hidden="true"
                    />
                </button>
            </div>

            {/* Bottom content */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                {(verified || hasFood || hasWifi) && (
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                        {verified && (
                            <GlassChip className="bg-emerald-500/25 ring-emerald-300/30">
                                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                                Verified
                            </GlassChip>
                        )}
                        {hasFood && (
                            <GlassChip>
                                <Utensils className="h-3 w-3" aria-hidden="true" />
                                Meals
                            </GlassChip>
                        )}
                        {hasWifi && (
                            <GlassChip>
                                <Wifi className="h-3 w-3" aria-hidden="true" />
                                WiFi
                            </GlassChip>
                        )}
                    </div>
                )}

                <h3 className="font-heading text-[19px] font-bold leading-tight text-white line-clamp-2">{title}</h3>
                {area && (
                    <p className="mt-1 flex items-center gap-1 text-[13px] text-white/80">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="line-clamp-1">{area}</span>
                    </p>
                )}

                <div className="mt-3.5 flex items-end justify-between gap-3 border-t border-white/15 pt-3">
                    <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-white/60">
                            {priceLabel ? 'Starting from' : 'Price'}
                        </p>
                        <p className="text-xl font-bold text-white tabular-nums leading-tight">
                            {priceLabel || 'On request'}
                            {priceLabel && isMonthlyRent && (
                                <span className="ml-0.5 text-sm font-medium text-white/70">/mo</span>
                            )}
                        </p>
                    </div>
                    <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-all duration-300 group-hover:bg-red group-hover:text-white group-hover:rotate-45"
                    >
                        <ArrowUpRight className="h-5 w-5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}

export default FeaturedProjectCard;
