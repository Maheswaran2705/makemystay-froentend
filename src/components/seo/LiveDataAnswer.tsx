import type { LiveAnswer } from '@/lib/server/pgMarketFacts';

/**
 * Answer-first block with a live data table. Rendered high on AEO answer pages so AI engines
 * and featured snippets can lift a dated, numeric answer. Data is computed on the server.
 */
export function LiveDataAnswer({ data, caption }: { data: LiveAnswer; caption: string }) {
    const updated = new Date(data.updatedIso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
    });
    return (
        <section
            id="quick-answer"
            data-seo="live-quick-answer"
            className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 md:p-6"
            aria-label="Quick answer"
        >
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-800">Quick answer · {data.eyebrow}</p>
            <p className="mt-2 text-[15px] md:text-base font-medium leading-relaxed text-slate-900">{data.answer}</p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="min-w-full text-sm">
                    <caption className="sr-only">{caption}</caption>
                    <thead className="bg-slate-100 text-left text-[11px] uppercase tracking-[0.12em] text-slate-500">
                        <tr>
                            {data.headers.map((h, i) => (
                                <th key={i} scope="col" className="px-4 py-2.5 font-bold">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.rows.map((row) => (
                            <tr key={row[0]}>
                                <th scope="row" className="px-4 py-2.5 text-left font-semibold text-slate-900">
                                    {row[0]}
                                </th>
                                {row.slice(1).map((cell, i) => (
                                    <td key={i} className="px-4 py-2.5 text-slate-700">
                                        {cell}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-3 text-xs text-slate-500">
                {data.footnote} Updated <time dateTime={data.updatedIso.slice(0, 10)}>{updated}</time>. Source: MakeMyStay listings;
                see the <a href="/reports" className="font-semibold text-brand-red hover:underline">Bangalore PG Rent Index</a>.
            </p>
        </section>
    );
}
