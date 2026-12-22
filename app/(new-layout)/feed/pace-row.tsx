import { use } from 'react';
import { RunnerAvatar } from '~app/(new-layout)/games/[game]/leaderboard/runner-avatar';
import Link from '~src/components/link';
import type { WrPaceItem } from '../../../types/feed.types';
import styles from './feed.module.scss';
import { formatRunTime } from './format';

export function PaceRow({ pace }: { pace: Promise<WrPaceItem[]> }) {
    const items = use(pace);
    if (items.length === 0) return null;

    return (
        <section className={styles.pace} aria-label="Live on WR pace">
            <div className={styles.paceTitle}>
                <span className={styles.dot} aria-hidden />
                Live on WR pace
            </div>
            <div className={styles.paceRow}>
                {items.map((item) => (
                    <Link
                        key={`${item.username}-${item.category.id}`}
                        href={`/live/${encodeURIComponent(item.username)}`}
                        className={styles.paceCard}
                    >
                        <RunnerAvatar
                            name={item.username}
                            picture={item.picture}
                        />
                        <span className={styles.paceText}>
                            <span className={styles.paceName}>
                                <b>{item.username}</b> {item.game.display}{' '}
                                {item.category.display}
                            </span>
                            <span className={styles.paceNumbers}>
                                {item.pace !== undefined ? (
                                    <>
                                        heading for{' '}
                                        <b>{formatRunTime(item.pace)}</b>, WR{' '}
                                        {formatRunTime(item.wr)}
                                    </>
                                ) : (
                                    <>
                                        at {item.currentSplitName}, WR{' '}
                                        {formatRunTime(item.wr)}
                                    </>
                                )}
                            </span>
                            <span className={styles.paceBar}>
                                <span
                                    style={{
                                        width: `${(item.currentSplitIndex / item.splitCount) * 100}%`,
                                    }}
                                />
                            </span>
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
