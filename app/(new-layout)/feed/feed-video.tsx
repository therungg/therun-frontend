'use client';

import { useEffect, useRef, useState } from 'react';
import { PlayFill } from 'react-bootstrap-icons';
import { createVodPlayer } from '~app/(new-layout)/games/[game]/leaderboard/vod-review/player/create-player';
import { videoSource, vodStartSeconds, youtubeParser } from '~src/lib/vod-url';
import styles from './posts/posts.module.scss';

export function FeedVideo({
    id,
    url,
    thumbnail,
    art,
    cover,
    loop,
    skipIntro,
    playing,
    muted,
    onPlay,
    onHold,
}: {
    id: number;
    url: string;
    thumbnail: string | null;
    art: string | null;
    cover: string | null;
    loop?: boolean;
    skipIntro: boolean;
    playing: boolean;
    muted: boolean;
    onPlay: () => void;
    onHold: () => void;
}) {
    const youtubeId = youtubeParser(url);
    const [failed, setFailed] = useState(false);
    const [thumbFailed, setThumbFailed] = useState(false);
    const [started, setStarted] = useState(false);
    const playerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!playing || !playerRef.current) return;
        const player = createVodPlayer(playerRef.current, url, {
            start: vodStartSeconds(url),
            muted,
            loop,
        });
        if (!player) {
            setFailed(true);
            return;
        }
        let gone = false;
        let last = 0;
        let skip = skipIntro && muted && youtubeId && !vodStartSeconds(url);
        let timer: ReturnType<typeof setInterval> | undefined;
        player.ready
            .then(() => {
                if (gone) return;
                player.play();
                timer = setInterval(() => {
                    const time = player.getTime();
                    const moving = last > 0 && time > last;
                    last = time;
                    if (!moving) return;
                    if (skip && time < 30) {
                        skip = false;
                        last = 30;
                        player.seek(30);
                        player.play();
                        return;
                    }
                    setStarted(true);
                    clearInterval(timer);
                }, 200);
            })
            .catch(() => setFailed(true));
        return () => {
            gone = true;
            clearInterval(timer);
            setStarted(false);
            player.destroy();
        };
    }, [playing, url, muted, loop, skipIntro, youtubeId]);

    useEffect(() => {
        if (!playing) return;
        const onBlur = () => {
            if (playerRef.current?.contains(document.activeElement)) onHold();
        };
        window.addEventListener('blur', onBlur);
        return () => window.removeEventListener('blur', onBlur);
    }, [playing, onHold]);

    const thumb = youtubeId
        ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
        : thumbnail && !thumbFailed
          ? thumbnail
          : art;
    const source = videoSource(url);

    let inner: React.ReactNode;
    if (playing && !failed) {
        inner = (
            <>
                <div ref={playerRef} className={styles.player} />
                {youtubeId && !started && thumb && (
                    <img src={thumb} alt="" className={styles.thumb} />
                )}
            </>
        );
    } else {
        const poster = (
            <>
                {thumb ? (
                    <img
                        src={thumb}
                        alt=""
                        loading="lazy"
                        className={styles.thumb}
                        onError={() => setThumbFailed(true)}
                    />
                ) : (
                    cover && (
                        <img
                            src={cover}
                            alt=""
                            loading="lazy"
                            className={styles.posterCover}
                        />
                    )
                )}
                <span className={styles.play}>
                    <PlayFill size={22} aria-hidden />
                </span>
            </>
        );
        inner = failed ? (
            <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className={styles.poster}
                aria-label={`Watch on ${source}`}
            >
                {poster}
            </a>
        ) : (
            <button
                type="button"
                className={styles.poster}
                onClick={onPlay}
                aria-label="Play video"
            >
                {poster}
            </button>
        );
    }

    return (
        <div
            className={styles.media}
            data-video={id}
            data-twitch={youtubeId ? undefined : ''}
        >
            {inner}
        </div>
    );
}
