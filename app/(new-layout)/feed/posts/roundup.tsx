import { RunnerAvatar } from '~app/(new-layout)/games/[game]/leaderboard/runner-avatar';
import Link from '~src/components/link';
import type { FeedItem } from '../../../../types/feed.types';
import { formatGap, formatRunTime } from '../format';
import styles from './posts.module.scss';
import { coverOf } from './shell';
import { place, runnerOf, where } from './text';

function Row({ item }: { item: FeedItem }) {
    const { data } = item;
    if (data.time === undefined) return null;
    const cover = coverOf(item);
    const name = runnerOf(item) ?? item.game.display;
    const cut =
        item.kind === 'pb' && data.previousPb && data.previousPb > data.time
            ? data.previousPb - data.time
            : 0;
    const rank =
        data.rank && data.boardSize && !(data.rankEstimate && data.rank === 1)
            ? `${data.rankEstimate ? 'about ' : ''}${place(data.rank)} of ${data.boardSize.toLocaleString('en-US')}`
            : null;
    const line = [item.game.display, where(item)].filter(Boolean).join(' · ');

    return (
        <Link href={`/feed/${item.id}`} className={styles.roundupRow}>
            {cover ? (
                <img src={cover} alt="" width={27} height={36} loading="lazy" />
            ) : (
                <span className={styles.roundupBlank}>
                    {item.game.display.charAt(0)}
                </span>
            )}
            <span className={styles.roundupWho}>
                <span className={styles.roundupName}>
                    <RunnerAvatar
                        name={name}
                        picture={item.user?.picture}
                        size="xs"
                    />
                    <span>{name}</span>
                </span>
                <span className={styles.roundupWhere}>{line}</span>
            </span>
            <span className={styles.roundupTime}>
                <b>{formatRunTime(data.time)}</b>
                {cut > 0 ? (
                    <span className={styles.ahead}>-{formatGap(cut)}</span>
                ) : (
                    rank && <span>{rank}</span>
                )}
            </span>
        </Link>
    );
}

export function RoundupPost({ items }: { items: FeedItem[] }) {
    return (
        <section className={styles.roundup}>
            <h2 className={styles.roundupTitle}>Also new</h2>
            {items.map((item) => (
                <Row key={item.id} item={item} />
            ))}
        </section>
    );
}
