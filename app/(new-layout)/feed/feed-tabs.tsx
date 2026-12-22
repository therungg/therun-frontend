'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { loadMyFeed } from '~src/actions/feed.action';
import type { FeedItem, WrPaceItem } from '../../../types/feed.types';
import styles from './feed.module.scss';
import { FeedList } from './feed-list';
import { FeedSide } from './feed-side';
import { Skeleton } from './skeleton';

type Tab = 'all' | 'mine';

export function FeedTabs({
    items,
    pace,
    loggedIn,
    admin,
    me,
}: {
    items: FeedItem[];
    pace: Promise<WrPaceItem[]>;
    loggedIn: boolean;
    admin: boolean;
    me: string | null;
}) {
    const params = useSearchParams();
    const tab: Tab = loggedIn && params.get('tab') === 'mine' ? 'mine' : 'all';
    const [mine, setMine] = useState<FeedItem[] | null>(null);
    const scroll = useRef<Record<Tab, number>>({ all: 0, mine: 0 });
    const asked = useRef(false);

    useEffect(() => {
        if (tab !== 'mine' || asked.current) return;
        asked.current = true;
        loadMyFeed()
            .then(setMine)
            .catch(() => setMine([]));
    }, [tab]);

    const shown = useRef(tab);
    useLayoutEffect(() => {
        if (shown.current === tab) return;
        shown.current = tab;
        window.scrollTo({ top: scroll.current[tab], behavior: 'instant' });
    }, [tab]);

    if (!loggedIn)
        return (
            <FeedList
                initialItems={items}
                pace={pace}
                loggedIn={false}
                admin={false}
                me={null}
            />
        );

    const pick = (next: Tab) => {
        if (next === tab) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        scroll.current[tab] = window.scrollY;
        window.history.replaceState(
            null,
            '',
            next === 'mine' ? '/feed?tab=mine' : '/feed',
        );
    };

    const bar = (
        <div className={styles.tabs} role="tablist">
            {(
                [
                    ['all', 'Everyone'],
                    ['mine', 'For you'],
                ] as const
            ).map(([key, label]) => (
                <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    className={styles.tab}
                    onClick={() => pick(key)}
                >
                    <span>{label}</span>
                </button>
            ))}
        </div>
    );

    return (
        <>
            <div className={tab === 'all' ? styles.pane : styles.hidden}>
                <FeedList
                    initialItems={items}
                    pace={pace}
                    loggedIn
                    admin={admin}
                    me={me}
                    active={tab === 'all'}
                    tabs={bar}
                />
            </div>
            <div className={tab === 'mine' ? styles.pane : styles.hidden}>
                {mine ? (
                    <FeedList
                        initialItems={mine}
                        pace={pace}
                        loggedIn
                        admin={admin}
                        me={me}
                        mode="mine"
                        everyone={items}
                        active={tab === 'mine'}
                        tabs={bar}
                    />
                ) : (
                    <>
                        <div className={styles.column}>
                            <header className={styles.top}>
                                <h1 className={styles.title}>Feed</h1>
                            </header>
                            {bar}
                            <Skeleton rows={6} />
                        </div>
                        <FeedSide entries={[]} pace={pace} />
                    </>
                )}
            </div>
        </>
    );
}
