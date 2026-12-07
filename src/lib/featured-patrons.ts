import { cacheLife, cacheTag } from 'next/cache';
import { dataUrl } from '~src/lib/data-url';
import type {
    FeaturedPatron,
    FeaturedPatronsResponse,
} from '../../types/patreon.types';

export async function fetchUserPicture(
    username: string | null,
): Promise<string | null> {
    if (!username) return null;
    try {
        const res = await fetch(dataUrl(`/users/global/${username}`));
        if (!res.ok) return null;
        const json = await res.json();
        return (json.result?.picture as string) ?? null;
    } catch {
        return null;
    }
}

async function hydratePatron(
    patron: FeaturedPatron | null,
): Promise<FeaturedPatron | null> {
    if (!patron || patron.preferences?.hide) return null;
    const picture = await fetchUserPicture(patron.username);
    return { ...patron, picture };
}

export async function getFeaturedPatrons(): Promise<FeaturedPatronsResponse> {
    // Remote: this runs in the header on every page render, and plain
    // 'use cache' is in-memory only at runtime — on Vercel that meant a
    // patreon-api + two users/global backend calls per page view.
    'use cache: remote';
    cacheLife('hours');
    cacheTag('featured-patrons');

    const url = `${process.env.NEXT_PUBLIC_PATREON_API_URL}/featured`;
    const res = await fetch(url);

    if (!res.ok) {
        throw new Error(`Featured patrons API error: ${res.status}`);
    }

    const data: FeaturedPatronsResponse = await res.json();

    const [supporterOfTheDay, latestPatron] = await Promise.all([
        hydratePatron(data.supporterOfTheDay),
        hydratePatron(data.latestPatron),
    ]);

    return { supporterOfTheDay, latestPatron };
}
