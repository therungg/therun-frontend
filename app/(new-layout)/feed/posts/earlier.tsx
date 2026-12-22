import Link from '~src/components/link';
import { convertSplitName } from '~src/components/transformers/split-name';
import type { FeedEarlier } from '../../../../types/feed.types';
import { formatGap, formatRunTime } from '../format';
import styles from './posts.module.scss';
import { place } from './text';

function sentence(earlier: FeedEarlier): string | null {
    const { data } = earlier;
    if (earlier.kind === 'near_miss') {
        if (data.time === undefined || !data.wr) return null;
        return `${formatGap(data.time - data.wr)} off the world record.`;
    }
    const at = data.splitName ? ` at ${convertSplitName(data.splitName)}` : '';
    if (data.pace !== undefined && data.wr && data.pace <= data.wr)
        return `Died on WR pace${at}.`;
    if (data.rank) return `Died${at}, on pace for ${place(data.rank)}.`;
    if (data.diedAt !== undefined)
        return `Died${at} on PB pace, ${formatRunTime(data.diedAt)} in.`;
    return null;
}

export function Earlier({
    earlier,
    avatar,
    name,
    ago,
}: {
    earlier: FeedEarlier;
    avatar: React.ReactNode;
    name: React.ReactNode;
    ago: string;
}) {
    const text = sentence(earlier);
    if (!text) return null;

    return (
        <div className={styles.parent}>
            <div className={styles.parentSide}>
                <div className={styles.parentAvatar}>{avatar}</div>
                <div className={styles.threadLine} />
            </div>
            <div className={styles.parentContent}>
                <div className={styles.meta}>
                    <span className={styles.name}>{name}</span>
                    <Link
                        href={`/feed/${earlier.id}`}
                        className={styles.when}
                        suppressHydrationWarning
                    >
                        {ago}
                    </Link>
                </div>
                <p className={styles.parentText}>{text}</p>
            </div>
        </div>
    );
}
