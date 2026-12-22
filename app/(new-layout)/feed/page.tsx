import { connection } from 'next/server';
import { Suspense } from 'react';
import { getSession } from '~src/actions/session.action';
import { getFeed, getFeedPace, withThumbnails } from '~src/lib/feed';
import buildMetadata from '~src/utils/metadata';
import type { FeedItem, WrPaceItem } from '../../../types/feed.types';
import styles from './feed.module.scss';
import { FeedTabs } from './feed-tabs';
import { Skeleton } from './skeleton';

export const metadata = buildMetadata({
    title: 'Feed',
    description:
        'New PBs, world records and close calls from runners on therun.gg.',
});

export default function FeedPage() {
    return (
        <div className={styles.layout}>
            <Suspense
                fallback={
                    <div className={styles.column}>
                        <header className={styles.top}>
                            <h1 className={styles.title}>Feed</h1>
                        </header>
                        <Skeleton rows={6} />
                    </div>
                }
            >
                <Feed />
            </Suspense>
        </div>
    );
}

async function Feed() {
    await connection();
    const pace = getFeedPace().catch((): WrPaceItem[] => []);
    const [items, session] = await Promise.all([
        getFeed()
            .then(withThumbnails)
            .catch((): FeedItem[] => []),
        getSession(),
    ]);

    return (
        <FeedTabs
            items={items}
            pace={pace}
            loggedIn={Boolean(session.id)}
            admin={Boolean(session.roles?.includes('admin'))}
            me={session.username || null}
        />
    );
}
