'use client';

/**
 * Desktop left-hand filter panel for listing pages (PG, rent, buy, plots).
 *
 * Same filter state as the top ListingFilterBar — it only changes how the controls are laid out:
 * a sticky sidebar with "Sort by", a price range slider and the category-specific filters
 * as tick lists. Only filters that exist in the loaded inventory are shown.
 * Hidden below `lg`; mobile keeps the Filters drawer in ListingFilterBar.
 */

import { useEffect, useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { AvailableTypeFilters, BudgetPreset, ListingCategoryKey } from '@/lib/listingPageUtils';

type SortValue = 'newest' | 'price_asc' | 'price_desc';

export interface ListingFilterSidebarProps {
    activeTabKey: ListingCategoryKey;
    sortBy: string;
    onSortChange: (val: SortValue) => void;

    minPrice: string;
    maxPrice: string;
    onBudgetApply: (min: string, max: string) => void;
    budgetPresets: BudgetPreset[];

    typeFilter: string;
    onTypeFilterChange: (val: string) => void;
    genderFilter?: 'male' | 'female';
    onGenderChange: (g: 'male' | 'female' | undefined) => void;
    sharingFilter: string;
    onSharingChange: (val: string) => void;
    foodOn: boolean;
    onFoodChange: (on: boolean) => void;
    furnishingFilter: string;
    onFurnishingChange: (val: string) => void;
    plotSizeFilter: string;
    onPlotSizeChange: (val: string) => void;

    availableOptions: AvailableTypeFilters;
    hasActiveFilters: boolean;
    onClearAll: () => void;
}

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
    { value: 'newest', label: 'Newest first' },
    { value: 'price_asc', label: 'Price: low to high' },
    { value: 'price_desc', label: 'Price: high to low' },
];

/** Slider bounds per category (monthly rent for PG/rent, total price for buy/plots). */
const RANGE: Record<ListingCategoryKey, { min: number; max: number; step: number }> = {
    pg: { min: 3000, max: 40000, step: 500 },
    rent: { min: 5000, max: 150000, step: 1000 },
    all: { min: 3000, max: 150000, step: 1000 },
    buy: { min: 0, max: 50000000, step: 500000 },
    plot: { min: 0, max: 50000000, step: 500000 },
};

function formatInr(n: number): string {
    if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(n % 1_00_00_000 === 0 ? 0 : 1)} Cr`;
    if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(n % 1_00_000 === 0 ? 0 : 1)} L`;
    return `₹${n.toLocaleString('en-IN')}`;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    const id = useId();
    return (
        <section aria-labelledby={id} className="py-5 border-t border-dashed border-line first:border-t-0 first:pt-0">
            <h3 id={id} className="text-[15px] font-semibold text-ink mb-3">
                {title}
            </h3>
            {children}
        </section>
    );
}

/** One tick-box row. `type="radio"` for single choice, `checkbox` for on/off. */
function TickOption({
    name,
    type = 'radio',
    checked,
    onChange,
    label,
    hint,
}: {
    name: string;
    type?: 'radio' | 'checkbox';
    checked: boolean;
    onChange: () => void;
    label: string;
    hint?: string;
}) {
    return (
        <label className="group flex items-center gap-3 min-h-[40px] cursor-pointer select-none">
            <input
                type={type}
                name={name}
                checked={checked}
                onChange={onChange}
                // Radios can't be unticked natively; let a second click clear the choice.
                onClick={type === 'radio' && checked ? onChange : undefined}
                className="peer sr-only"
            />
            <span
                aria-hidden="true"
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-red/40 peer-focus-visible:ring-offset-1 ${
                    checked ? 'border-red bg-red' : 'border-line bg-[#F4F2F3] group-hover:border-ink/40'
                }`}
            >
                {checked && (
                    <svg viewBox="0 0 12 10" className="h-2.5 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 5l3.5 3.5L11 1" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                )}
            </span>
            <span className={`text-[15px] ${checked ? 'text-ink font-medium' : 'text-slate group-hover:text-ink'}`}>
                {label}
                {hint && <span className="ml-1 text-xs text-slate">{hint}</span>}
            </span>
        </label>
    );
}

/** Two-thumb price slider. Updates the label live; applies the filter when the thumb is released. */
function PriceRange({
    category,
    minPrice,
    maxPrice,
    onApply,
}: {
    category: ListingCategoryKey;
    minPrice: string;
    maxPrice: string;
    onApply: (min: string, max: string) => void;
}) {
    const bounds = RANGE[category] ?? RANGE.all;
    const toNum = (v: string, fallback: number) => {
        const n = Number(v);
        return v !== '' && Number.isFinite(n) ? Math.min(Math.max(n, bounds.min), bounds.max) : fallback;
    };
    const [lo, setLo] = useState(() => toNum(minPrice, bounds.min));
    const [hi, setHi] = useState(() => toNum(maxPrice, bounds.max));

    // Follow outside changes (presets, Clear all, URL).
    useEffect(() => {
        setLo(toNum(minPrice, bounds.min));
        setHi(toNum(maxPrice, bounds.max));
    }, [minPrice, maxPrice, bounds.min, bounds.max]);

    const commit = (nextLo = lo, nextHi = hi) => {
        onApply(nextLo <= bounds.min ? '' : String(nextLo), nextHi >= bounds.max ? '' : String(nextHi));
    };

    const span = bounds.max - bounds.min || 1;
    const leftPct = ((lo - bounds.min) / span) * 100;
    const rightPct = ((hi - bounds.min) / span) * 100;
    const thumb =
        'absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-5 appearance-none bg-transparent pointer-events-none ' +
        '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 ' +
        '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-red [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow ' +
        '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full ' +
        '[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-red [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:cursor-pointer ' +
        'focus-visible:outline-none focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-red/40';

    return (
        <div>
            <div className="relative h-5 mx-2">
                <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
                <div
                    className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-red"
                    style={{ left: `${leftPct}%`, right: `${100 - rightPct}%` }}
                />
                <input
                    type="range"
                    aria-label="Minimum price"
                    min={bounds.min}
                    max={bounds.max}
                    step={bounds.step}
                    value={lo}
                    onChange={(e) => setLo(Math.min(Number(e.target.value), hi - bounds.step))}
                    onPointerUp={() => commit()}
                    onKeyUp={() => commit()}
                    className={thumb}
                />
                <input
                    type="range"
                    aria-label="Maximum price"
                    min={bounds.min}
                    max={bounds.max}
                    step={bounds.step}
                    value={hi}
                    onChange={(e) => setHi(Math.max(Number(e.target.value), lo + bounds.step))}
                    onPointerUp={() => commit()}
                    onKeyUp={() => commit()}
                    className={thumb}
                />
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-ink tabular-nums">
                <span>{formatInr(lo)}</span>
                <span>
                    {formatInr(hi)}
                    {hi >= bounds.max ? '+' : ''}
                </span>
            </div>
        </div>
    );
}

export function ListingFilterSidebar({
    activeTabKey,
    sortBy,
    onSortChange,
    minPrice,
    maxPrice,
    onBudgetApply,
    budgetPresets,
    typeFilter,
    onTypeFilterChange,
    genderFilter,
    onGenderChange,
    sharingFilter,
    onSharingChange,
    foodOn,
    onFoodChange,
    furnishingFilter,
    onFurnishingChange,
    plotSizeFilter,
    onPlotSizeChange,
    availableOptions,
    hasActiveFilters,
    onClearAll,
}: ListingFilterSidebarProps) {
    const isPg = activeTabKey === 'pg';
    const isRentOrBuy = activeTabKey === 'rent' || activeTabKey === 'buy' || activeTabKey === 'all';
    const isPlot = activeTabKey === 'plot';
    const priceTitle = activeTabKey === 'buy' || activeTabKey === 'plot' ? 'Price range' : 'Monthly rent';

    const presetActive = useMemo(
        () => budgetPresets.find((p) => p.min === minPrice && p.max === maxPrice)?.id ?? '',
        [budgetPresets, minPrice, maxPrice],
    );

    return (
        <aside
            aria-label="Filter listings"
            className="hidden lg:block self-start lg:sticky lg:top-[var(--listing-sticky-top,236px)] lg:max-h-[calc(100dvh-var(--listing-sticky-top,236px)-16px)] lg:overflow-y-auto overscroll-contain [scrollbar-width:thin] rounded-[14px] border border-line bg-white p-5 shadow-[0_2px_8px_rgba(26,20,22,0.04)]"
        >
            <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-bold text-ink">Filters</h2>
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={onClearAll}
                        className="text-sm font-semibold text-red hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red/40"
                    >
                        Clear all
                    </button>
                )}
            </div>

            <Section title="Sort by">
                {SORT_OPTIONS.map((o) => (
                    <TickOption
                        key={o.value}
                        name="sidebar-sort"
                        checked={sortBy === o.value}
                        onChange={() => onSortChange(sortBy === o.value && o.value !== 'newest' ? 'newest' : o.value)}
                        label={o.label}
                    />
                ))}
            </Section>

            <Section title={priceTitle}>
                <PriceRange
                    key={activeTabKey}
                    category={activeTabKey}
                    minPrice={minPrice}
                    maxPrice={maxPrice}
                    onApply={onBudgetApply}
                />
                <div className="mt-3">
                    {budgetPresets.map((p) => (
                        <TickOption
                            key={p.id}
                            name="sidebar-budget"
                            checked={presetActive === p.id}
                            onChange={() =>
                                presetActive === p.id ? onBudgetApply('', '') : onBudgetApply(p.min, p.max)
                            }
                            label={p.label}
                        />
                    ))}
                </div>
            </Section>

            {isPg && availableOptions.pgGenders.length > 0 && (
                <Section title="For">
                    {availableOptions.pgGenders.map((g) => (
                        <TickOption
                            key={g}
                            name="sidebar-gender"
                            checked={genderFilter === g}
                            onChange={() => onGenderChange(genderFilter === g ? undefined : g)}
                            label={g === 'male' ? 'Boys' : 'Girls'}
                        />
                    ))}
                </Section>
            )}

            {isPg && availableOptions.pgSharing.length > 0 && (
                <Section title="Sharing">
                    {availableOptions.pgSharing.map((s) => (
                        <TickOption
                            key={s}
                            name="sidebar-sharing"
                            checked={sharingFilter === s}
                            onChange={() => onSharingChange(sharingFilter === s ? '' : s)}
                            label={s === 'Private' ? 'Private room' : `${s} sharing`}
                        />
                    ))}
                </Section>
            )}

            {isPg && availableOptions.hasPgFood && (
                <Section title="Food">
                    <TickOption
                        name="sidebar-food"
                        type="checkbox"
                        checked={foodOn}
                        onChange={() => onFoodChange(!foodOn)}
                        label="Meals included"
                    />
                </Section>
            )}

            {isRentOrBuy && availableOptions.bhkTypes.length > 0 && (
                <Section title="Room type">
                    {availableOptions.bhkTypes.map((t) => (
                        <TickOption
                            key={t}
                            name="sidebar-bhk"
                            checked={typeFilter === t}
                            onChange={() => onTypeFilterChange(typeFilter === t ? 'all' : t)}
                            label={t}
                        />
                    ))}
                </Section>
            )}

            {isRentOrBuy && availableOptions.furnishingOptions.length > 0 && (
                <Section title="Furnishing">
                    {availableOptions.furnishingOptions.map((o) => (
                        <TickOption
                            key={o.value}
                            name="sidebar-furnishing"
                            checked={furnishingFilter === o.value}
                            onChange={() => onFurnishingChange(furnishingFilter === o.value ? '' : o.value)}
                            label={o.label}
                        />
                    ))}
                </Section>
            )}

            {isPlot && availableOptions.plotSizeBuckets.length > 0 && (
                <Section title="Plot size">
                    {availableOptions.plotSizeBuckets.map((b) => (
                        <TickOption
                            key={b.id}
                            name="sidebar-plot"
                            checked={plotSizeFilter === b.id}
                            onChange={() => onPlotSizeChange(plotSizeFilter === b.id ? '' : b.id)}
                            label={b.label}
                        />
                    ))}
                </Section>
            )}
        </aside>
    );
}
