'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import type { HomeInventorySummary } from '@/lib/homePageData';
import { Link } from '@/lib/navigation';

const MOSAIC_ROTATION_MS = 10 * 60 * 1000;

interface HomeIntroProps {
    summary?: HomeInventorySummary;
}

export function HomeIntro({ summary }: HomeIntroProps) {
    const mosaicPhotos = useMemo(() => summary?.mosaicPhotos ?? [], [summary?.mosaicPhotos]);
    const hasMosaic = mosaicPhotos.length >= 4;
    const [slotIndex, setSlotIndex] = useState(0);

    useEffect(() => {
        if (mosaicPhotos.length <= 4) return;

        let timeoutId: ReturnType<typeof setTimeout>;

        const syncAndSchedule = () => {
            const now = Date.now();
            setSlotIndex(Math.floor(now / MOSAIC_ROTATION_MS));
            const msUntilNextSlot = MOSAIC_ROTATION_MS - (now % MOSAIC_ROTATION_MS);
            timeoutId = setTimeout(syncAndSchedule, msUntilNextSlot);
        };

        syncAndSchedule();
        return () => clearTimeout(timeoutId);
    }, [mosaicPhotos.length]);

    const visibleMosaicPhotos = useMemo(() => {
        if (mosaicPhotos.length <= 4) return mosaicPhotos;
        const total = mosaicPhotos.length;
        const start = (slotIndex * 4) % total;
        return Array.from({ length: 4 }, (_, i) => mosaicPhotos[(start + i) % total]);
    }, [mosaicPhotos, slotIndex]);

    const liveNumbers = [
        summary && summary.totalListings > 0
            ? { label: 'Live listings in Bangalore', value: summary.totalListings, href: '/properties' }
            : null,
        summary && summary.pgCount > 0
            ? { label: 'PGs & coliving', value: summary.pgCount, href: '/pg/bangalore' }
            : null,
        summary && summary.flatCount > 0
            ? { label: 'Flats for rent', value: summary.flatCount, href: '/rent/bangalore' }
            : null,
        summary && summary.areaCount > 0
            ? { label: 'Bangalore areas', value: summary.areaCount, href: '#browse-by-area-heading' }
            : null,
    ].filter((item): item is { label: string; value: number; href: string } => item !== null);

    return (
        <section id="about-us" className="bg-white border-t border-line py-12 md:py-20">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
                <div
                    className={`grid grid-cols-1 gap-8 lg:gap-12 items-center ${
                        hasMosaic ? 'lg:grid-cols-12' : ''
                    }`}
                >
                    <div className={hasMosaic ? 'lg:col-span-6 min-w-0' : 'max-w-[66ch]'}>
                        <h2 className="font-heading font-bold text-[28px] sm:text-[34px] md:text-[40px] leading-[1.15] tracking-[-0.015em] text-ink">
                            Verified homes across Bangalore, without broker guesswork
                        </h2>
                        <p className="mt-4 text-base md:text-[17px] leading-[1.7] text-slate max-w-[56ch]">
                            MakeMyStay.ai helps renters compare verified PGs, coliving spaces, and flats
                            across Bangalore with real property photos and upfront pricing. Explore live
                            listings, book visits directly, and shortlist homes without endless broker
                            follow-ups.
                        </p>
                        <div className="mt-6">
                            <Link
                                to="/about"
                                className="min-h-[44px] inline-flex items-center gap-2 text-sm md:text-base font-semibold text-red hover:text-red-hover hover:underline underline-offset-4 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2"
                            >
                                <span>Read our story</span>
                                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>

                    {hasMosaic && (
                        <div className="lg:col-span-6">
                            <div className="grid grid-cols-2 gap-3">
                                {visibleMosaicPhotos.map((photo) => (
                                    <Link
                                        key={photo.url}
                                        to={photo.href}
                                        aria-label={photo.alt}
                                        className="relative aspect-[4/3] overflow-hidden rounded-[14px] border border-line bg-blush-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2"
                                    >
                                        <OptimizedImage
                                            key={photo.url}
                                            src={photo.url}
                                            alt={photo.alt}
                                            fill
                                            placeholder="blur"
                                            size="medium"
                                            sizes="(max-width: 1024px) 45vw, 280px"
                                            className="object-cover"
                                        />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {liveNumbers.length > 0 && (
                    <dl className="mt-10 md:mt-12 pt-8 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-6">
                        {liveNumbers.map((item) => (
                            <div key={item.label}>
                                {item.href.startsWith('#') ? (
                                    <a
                                        href={item.href}
                                        className="group block rounded-xl p-1 -m-1 transition-colors hover:bg-blush-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2"
                                    >
                                        <dd className="font-heading font-bold text-3xl md:text-4xl text-red tabular-nums group-hover:text-red-hover">
                                            {item.value.toLocaleString('en-IN')}
                                        </dd>
                                        <dt className="mt-1 text-sm font-medium text-slate group-hover:text-ink">
                                            {item.label}
                                        </dt>
                                    </a>
                                ) : (
                                    <Link
                                        to={item.href}
                                        className="group block rounded-xl p-1 -m-1 transition-colors hover:bg-blush-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2"
                                    >
                                        <dd className="font-heading font-bold text-3xl md:text-4xl text-red tabular-nums group-hover:text-red-hover">
                                            {item.value.toLocaleString('en-IN')}
                                        </dd>
                                        <dt className="mt-1 text-sm font-medium text-slate group-hover:text-ink">
                                            {item.label}
                                        </dt>
                                    </Link>
                                )}
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </section>
    );
}
