import { isEmbeddableVod } from '~src/lib/vod-url';
import type { FeedItem } from '../../../../types/feed.types';
import { FeedVideo } from '../feed-video';
import styles from './posts.module.scss';
import { coverOf, type PlayState } from './shell';

export function videoOf(item: FeedItem): string | null {
    const url = item.data.vodUrl ?? item.run?.vodUrl;
    return url && isEmbeddableVod(url) ? url : null;
}

export function Video({
    item,
    play,
    bar,
    loop,
}: {
    item: FeedItem;
    play: PlayState;
    bar?: React.ReactNode;
    loop?: boolean;
}) {
    const video = videoOf(item);
    if (!video) return null;

    return (
        <div className={styles.joined}>
            <FeedVideo
                id={item.id}
                url={video}
                thumbnail={item.thumbnail}
                art={item.game.art ?? null}
                cover={coverOf(item)}
                loop={loop}
                skipIntro={(item.data.time ?? 0) >= 120000}
                playing={play.playing}
                muted={play.muted}
                onPlay={play.onPlay}
                onHold={play.onHold}
            />
            {bar && <div className={styles.bar}>{bar}</div>}
        </div>
    );
}

export function Art({ item, bar }: { item: FeedItem; bar?: React.ReactNode }) {
    if (!item.game.art) return null;

    return (
        <div className={styles.joined}>
            <div className={styles.art}>
                <img src={item.game.art} alt="" loading="lazy" />
            </div>
            {bar && <div className={styles.bar}>{bar}</div>}
        </div>
    );
}

export function Bar({
    value,
    label,
    tone,
}: {
    value: React.ReactNode;
    label?: React.ReactNode;
    tone?: string;
}) {
    return (
        <>
            <span className={tone ? `${styles.value} ${tone}` : styles.value}>
                {value}
            </span>
            {label && <span className={styles.barLabel}>{label}</span>}
        </>
    );
}
