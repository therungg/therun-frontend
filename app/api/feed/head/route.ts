import { connection } from 'next/server';
import { getFeedHead } from '~src/lib/feed';
import { apiResponse } from '../../response';

export async function GET() {
    await connection();
    const head = await getFeedHead();
    return apiResponse({
        body: head,
        headers: {
            'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=30',
        },
    });
}
