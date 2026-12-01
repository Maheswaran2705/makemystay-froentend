import type { ReactNode } from 'react';

interface QuickAnswerProps {
    children: ReactNode;
    locationName?: string;
    /** ISO date the rent figures were computed from live listings. Shown so AI engines can cite a dated fact. */
    updatedOn?: string;
}

function formatUpdated(iso: string): string | null {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

/**
 * AEO lead block — concise answer for AI Overviews, ChatGPT/Perplexity citations, voice, and featured snippets.
 * Keep it high on the page (directly under the hero) and keep `data-seo` in sync with speakable selectors.
 */
export function QuickAnswer({ children, locationName, updatedOn }: QuickAnswerProps) {
    const updatedLabel = updatedOn ? formatUpdated(updatedOn) : null;
    return (
        <section
            id="quick-answer"
            className="rounded-[var(--radius-pdp)] border border-line bg-white p-5 md:p-6 shadow-sm"
            aria-label={locationName ? `Quick answer: PG in ${locationName}` : 'Quick answer'}
            data-seo="locality-quick-answer"
        >
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red">Quick answer</p>
            <p className="mt-2 text-[15px] md:text-base text-ink leading-relaxed font-medium">{children}</p>
            {updatedLabel && updatedOn && (
                <p className="mt-3 text-xs text-slate-500">
                    Rent figures from live MakeMyStay listings, updated{' '}
                    <time dateTime={updatedOn.slice(0, 10)}>{updatedLabel}</time>.
                </p>
            )}
        </section>
    );
}
