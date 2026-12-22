import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { getSession } from '~src/actions/session.action';
import {
    getFeed,
    getFeedItem,
    getFeedPace,
    withThumbnails,
} from '~src/lib/feed';
import buildMetadata from '~src/utils/metadata';
import type {
    FeedItem,
    FeedItemRow,
    WrPaceItem,
} from '../../../../types/feed.types';
import styles from '../feed.module.scss';
import { FeedList } from '../feed-list';
import { shareDescription, shareTitle } from '../share';

interface PageProps {
    params: Promise<{ id: string }>;
}

async function load(raw: string): Promise<FeedItemRow | null> {
    if (!/^\d{1,12}$/.test(raw)) return null;
    return getFeedItem(Number(raw));
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { id } = await params;
    const item = await load(id);
    if (!item) return buildMetadata({ title: 'Feed', description: '' });
    const title = shareTitle(item);
    return buildMetadata({
        absoluteTitle: `${title} | The Run`,
        description: shareDescription(item),
        images: [
            {
                url: `/api/feed/${item.id}/image`,
                width: 1200,
                height: 630,
                type: 'image/png',
                alt: title,
            },
        ],
    });
}

export default async function FeedItemPage({ params }: PageProps) {
    const { id } = await params;
    const item = await load(id);
    if (!item) notFound();
    await connection();
    const pace = getFeedPace().catch((): WrPaceItem[] => []);
    const [[lead], items, session] = await Promise.all([
        withThumbnails([item]),
        getFeed()
            .then(withThumbnails)
            .catch((): FeedItem[] => []),
        getSession(),
    ]);

    return (
        <div className={styles.layout}>
            <FeedList
                initialItems={items}
                pace={pace}
                loggedIn={Boolean(session.id)}
                admin={Boolean(session.roles?.includes('admin'))}
                me={session.username || null}
                lead={lead}
            />
        </div>
    );
}
