'use server';

import { updateTag } from 'next/cache';
import { getSession } from '~src/actions/session.action';
import { ApiError, apiFetch } from '~src/lib/api-client';
import { getFeedPage, withThumbnails } from '~src/lib/feed';
import {
    type FeedItem,
    type FeedItemRow,
    type ReactionCounts,
    type ReactionKey,
} from '../../types/feed.types';

export async function loadMoreFeed(before: string): Promise<FeedItem[]> {
    return withThumbnails(await getFeedPage(before));
}

export async function refreshFeed(): Promise<FeedItem[]> {
    return withThumbnails(await getFeedPage());
}

export async function loadMyFeed(before?: string): Promise<FeedItem[]> {
    const session = await getSession();
    if (!session?.id) return [];

    const rows = await apiFetch<FeedItemRow[]>(
        before
            ? `/feed/mine?before=${encodeURIComponent(before)}`
            : '/feed/mine',
        { sessionId: session.id },
    );
    return withThumbnails(rows);
}

export async function getMyReactions(
    ids: number[],
): Promise<Record<number, ReactionKey>> {
    if (ids.length === 0) return {};
    const session = await getSession();
    if (!session?.id) return {};

    return apiFetch<Record<number, ReactionKey>>(
        `/feed/reactions?ids=${ids.join(',')}`,
        { sessionId: session.id },
    );
}

export async function reactToFeedItem(
    id: number,
    type: ReactionKey | null,
): Promise<ReactionCounts> {
    const session = await getSession();
    if (!session?.id) throw new Error('Not logged in');

    const { reactions } = await apiFetch<{ reactions: ReactionCounts }>(
        `/feed/items/${id}/reaction`,
        type
            ? { method: 'PUT', sessionId: session.id, body: { type } }
            : { method: 'DELETE', sessionId: session.id },
    );
    return reactions;
}

export async function hideFeedItem(id: number): Promise<void> {
    const session = await getSession();
    if (!session?.roles?.includes('admin')) throw new Error('Not allowed');

    await apiFetch(`/feed/items/${id}/hidden`, {
        method: 'PUT',
        sessionId: session.id,
        body: { hidden: true },
    });
    updateTag(`feed-item-${id}`);
    updateTag('feed');
}

export async function captionFeedItem(
    id: number,
    text: string | null,
): Promise<{ caption: string | null } | { error: string }> {
    const session = await getSession();
    if (!session?.id) return { error: 'Log in first.' };

    try {
        const { caption } = await apiFetch<{ caption: string | null }>(
            `/feed/items/${id}/caption`,
            text
                ? { method: 'PUT', sessionId: session.id, body: { text } }
                : { method: 'DELETE', sessionId: session.id },
        );
        updateTag(`feed-item-${id}`);
        updateTag('feed');
        return { caption };
    } catch (e) {
        if (e instanceof ApiError && e.status === 400 && e.message)
            return { error: e.message };
        return { error: "Couldn't save it." };
    }
}
