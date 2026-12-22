import { cacheLife, cacheTag } from 'next/cache';
import { ApiError, apiFetch } from '~src/lib/api-client';
import {
    getTwitchVodThumbnail,
    twitchVideoId,
} from '~src/lib/twitch-vod-thumbnail';
import {
    type FeedHeadRow,
    type FeedItem,
    type FeedItemRow,
    type WrPaceItem,
} from '../../types/feed.types';

export async function getFeed(): Promise<FeedItemRow[]> {
    'use cache: remote';
    cacheLife({ stale: 15, revalidate: 30, expire: 300 });
    cacheTag('feed');

    return apiFetch<FeedItemRow[]>('/feed');
}

export async function getFeedItem(id: number): Promise<FeedItemRow | null> {
    'use cache: remote';
    cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
    cacheTag(`feed-item-${id}`);

    try {
        return await apiFetch<FeedItemRow>(`/feed/items/${id}`);
    } catch (e) {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
    }
}

export async function getFeedPage(before?: string): Promise<FeedItemRow[]> {
    return apiFetch<FeedItemRow[]>(
        before ? `/feed?before=${encodeURIComponent(before)}` : '/feed',
    );
}

export async function getFeedPace(): Promise<WrPaceItem[]> {
    'use cache: remote';
    cacheLife({ stale: 15, revalidate: 30, expire: 120 });

    return apiFetch<WrPaceItem[]>('/feed/pace');
}

export async function withThumbnails(
    items: FeedItemRow[],
): Promise<FeedItem[]> {
    return Promise.all(
        items.map(async (item) => {
            const url = item.data.vodUrl ?? item.run?.vodUrl;
            const id = url ? twitchVideoId(url) : null;
            const thumbnail = id
                ? await getTwitchVodThumbnail(id).catch(() => null)
                : null;
            return { ...item, thumbnail };
        }),
    );
}

export async function getFeedHead(): Promise<FeedHeadRow[]> {
    'use cache: remote';
    cacheLife({ stale: 15, revalidate: 30, expire: 120 });

    return apiFetch<FeedHeadRow[]>('/feed/head');
}
