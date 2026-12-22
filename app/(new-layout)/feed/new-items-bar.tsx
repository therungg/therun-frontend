'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'react-bootstrap-icons';
import { RunnerAvatar } from '~app/(new-layout)/games/[game]/leaderboard/runner-avatar';
import { refreshFeed } from '~src/actions/feed.action';
import type { FeedHeadRow, FeedItem } from '../../../types/feed.types';
import styles from './feed.module.scss';

export function NewItemsBar({
    newest,
    shown,
    onShow,
}: {
    newest: string | null;
    shown: Set<number>;
    onShow: (fresh: FeedItem[]) => void;
}) {
    const [head, setHead] = useState<FeedHeadRow[]>([]);
    const [fresh, setFresh] = useState<FeedItem[]>([]);

    useEffect(() => {
        const poll = () => {
            if (document.hidden) return;
            fetch('/api/feed/head')
                .then((res) => (res.ok ? res.json() : Promise.reject()))
                .then(setHead)
                .catch(() => {});
        };
        const timer = setInterval(poll, 30000);
        document.addEventListener('visibilitychange', poll);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', poll);
        };
    }, []);

    const isNew = (row: { id: number; at: string }) =>
        !shown.has(row.id) && (!newest || new Date(row.at) > new Date(newest));
    const waiting = head.filter(isNew).map((row) => row.id);
    const key = waiting.join(',');

    useEffect(() => {
        if (!key) return;
        refreshFeed()
            .then(setFresh)
            .catch(() => {});
    }, [key]);

    const newer = fresh.filter(isNew);
    if (newer.length === 0) return null;

    const faces: { name: string; picture?: string | null }[] = [];
    for (const item of newer) {
        const name = item.user?.username ?? item.data.srcPlayer;
        if (!name || faces.some((face) => face.name === name)) continue;
        faces.push({ name, picture: item.user?.picture });
        if (faces.length === 3) break;
    }

    return (
        <div className={styles.newHolder}>
            <button
                type="button"
                className={styles.newPill}
                onClick={() => {
                    onShow(fresh);
                    setHead([]);
                    setFresh([]);
                }}
            >
                <ArrowUp size={14} aria-hidden />
                {faces.length > 0 && (
                    <span className={styles.newFaces}>
                        {faces.map((face) => (
                            <RunnerAvatar
                                key={face.name}
                                name={face.name}
                                picture={face.picture}
                                size="xs"
                            />
                        ))}
                    </span>
                )}
                {newer.length === 1
                    ? '1 new post'
                    : `${newer.length} new posts`}
            </button>
        </div>
    );
}
