import { Suspense } from 'react';
import Link from '~src/components/link';
import type { FeedItem, WrPaceItem } from '../../../types/feed.types';
import type { Entry } from './arrange';
import styles from './feed.module.scss';
import { PaceRow } from './pace-row';
import { coverOf, gameHref } from './posts/shell';

export function FeedSide({
    entries,
    pace,
}: {
    entries: Entry[];
    pace: Promise<WrPaceItem[]>;
}) {
    const newest = Math.max(
        ...entries.map((entry) => new Date(entry.item.at).getTime()),
    );
    const games = new Map<number, { item: FeedItem; posts: number }>();
    for (const entry of entries) {
        const items = entry.roundup
            ? [entry.item, ...entry.earlier]
            : [entry.item];
        for (const item of items) {
            if (newest - new Date(item.at).getTime() > 86_400_000) continue;
            const posts = entry.roundup ? 1 : 1 + entry.earlier.length;
            const found = games.get(item.game.id);
            if (found) found.posts += posts;
            else games.set(item.game.id, { item, posts });
        }
    }
    const top = [...games.values()]
        .sort((a, b) => b.posts - a.posts)
        .slice(0, 8);

    return (
        <aside className={styles.side}>
            <Suspense fallback={null}>
                <PaceRow pace={pace} />
            </Suspense>
            {top.length > 0 && (
                <section className={styles.sideBox}>
                    <h2 className={styles.sideTitle}>Today in the feed</h2>
                    {top.map(({ item, posts }) => {
                        const cover = coverOf(item);
                        return (
                            <Link
                                key={item.game.id}
                                href={gameHref(item)}
                                className={styles.sideGame}
                            >
                                {cover ? (
                                    <img
                                        src={cover}
                                        alt=""
                                        width={27}
                                        height={36}
                                        loading="lazy"
                                    />
                                ) : (
                                    <span className={styles.sideBlank}>
                                        {item.game.display.charAt(0)}
                                    </span>
                                )}
                                <span className={styles.sideName}>
                                    {item.game.display}
                                </span>
                                <span className={styles.sideCount}>
                                    {posts}
                                </span>
                            </Link>
                        );
                    })}
                </section>
            )}
        </aside>
    );
}
