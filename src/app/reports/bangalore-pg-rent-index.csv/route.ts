import { loadRentIndex, rentIndexCsv } from '@/lib/server/pgRentIndex';

export const revalidate = 3600;

/** Bangalore PG Rent Index as CSV (CC BY 4.0). Same numbers as /reports. */
export async function GET() {
    const snapshot = await loadRentIndex();
    return new Response(rentIndexCsv(snapshot), {
        headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `inline; filename="bangalore-pg-rent-index-${snapshot.monthIso}.csv"`,
            'Cache-Control': 'public, max-age=3600',
        },
    });
}
