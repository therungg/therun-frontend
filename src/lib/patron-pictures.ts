import { cacheLife, cacheTag } from 'next/cache';
import { getAllPatrons } from '~app/api/patreons/get-all-patrons.action';
import { fetchUserPicture } from '~src/lib/featured-patrons';

export async function getPatronPictures(): Promise<
    Record<string, string | null>
> {
    'use cache: remote';
    cacheLife('hours');
    cacheTag('patrons');

    const names = Object.keys((await getAllPatrons()) || {});
    const pictures = await Promise.all(names.map(fetchUserPicture));

    return Object.fromEntries(names.map((name, i) => [name, pictures[i]]));
}
