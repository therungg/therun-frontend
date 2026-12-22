'use client';

import {
    Fragment,
    Suspense,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { ArrowLeft } from 'react-bootstrap-icons';
import { toast } from 'react-toastify';
import {
    captionFeedItem,
    getMyReactions,
    hideFeedItem,
    loadMoreFeed,
    loadMyFeed,
    reactToFeedItem,
    refreshFeed,
} from '~src/actions/feed.action';
import Link from '~src/components/link';
import { getTwitchOAuthURL } from '~src/components/twitch/twitch-oauth';
import type {
    FeedItem,
    ReactionCounts,
    ReactionKey,
    WrPaceItem,
} from '../../../types/feed.types';
import { arrange, type Entry, sizeOf } from './arrange';
import styles from './feed.module.scss';
import { FeedPost, hasPost } from './feed-post';
import { FeedSide } from './feed-side';
import { NewItemsBar } from './new-items-bar';
import { PaceRow } from './pace-row';
import { RoundupPost } from './posts/roundup';
import { storyline } from './posts/shell';
import { Skeleton } from './skeleton';

function linked(items: FeedItem[]): Set<number> {
    return new Set(items.flatMap((item) => item.earlier?.id ?? []));
}

function storied(entries: Entry[]): Set<number> {
    const seen = new Set<string>();
    const ids = new Set<number>();
    const newest = entries
        .filter((entry) => !entry.roundup)
        .map((entry) => entry.item)
        .sort((a, b) => (a.at < b.at ? 1 : -1));
    for (const item of newest) {
        if (!storyline(item)) continue;
        const key = [
            item.user?.username.toLowerCase() ?? item.data.srcPlayer,
            item.game.id,
            item.category?.id,
            item.subcategoryKey,
        ].join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        ids.add(item.id);
    }
    return ids;
}

export function FeedList({
    initialItems,
    pace,
    loggedIn,
    admin,
    me,
    lead,
    mode = 'all',
    everyone,
    active = true,
    tabs,
}: {
    initialItems: FeedItem[];
    pace: Promise<WrPaceItem[]>;
    loggedIn: boolean;
    admin: boolean;
    me: string | null;
    lead?: FeedItem;
    mode?: 'all' | 'mine';
    everyone?: FeedItem[];
    active?: boolean;
    tabs?: React.ReactNode;
}) {
    const short = initialItems.length < 50;
    const spare = (known: Set<number>) =>
        mode === 'mine'
            ? (everyone ?? []).filter(
                  (item) => hasPost(item.kind) && !known.has(item.id),
              )
            : undefined;
    const [first] = useState(() => {
        const hidden = linked(lead ? [lead, ...initialItems] : initialItems);
        const page = arrange(
            initialItems.filter(
                (item) =>
                    hasPost(item.kind) &&
                    !hidden.has(item.id) &&
                    item.id !== lead?.id,
            ),
            [],
            short,
            spare(new Set(initialItems.map((item) => item.id))),
        );
        return lead
            ? {
                  ...page,
                  entries: [
                      { item: lead, earlier: [], size: sizeOf(lead) },
                      ...page.entries,
                  ],
              }
            : page;
    });
    const [entries, setEntries] = useState(first.entries);
    const rest = useRef(first.rest);
    const [mine, setMine] = useState<Record<number, ReactionKey>>({});
    const [playing, setPlaying] = useState<{
        id: number;
        held: boolean;
        muted: boolean;
    } | null>(null);
    const [loading, setLoading] = useState(false);
    const [phase, setPhase] = useState(
        mode === 'mine' && !short ? 'mine' : 'all',
    );
    const [done, setDone] = useState(mode === 'all' && short);
    const [oldest, setOldest] = useState(
        mode === 'mine' && short
            ? null
            : (initialItems[initialItems.length - 1]?.at ?? null),
    );
    const asked = useRef(new Set<number>());
    const waitForScroll = useRef(false);
    const sentinel = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = list.current;
        if (!el) return;
        if (!active) {
            setPlaying(null);
            return;
        }
        const connection = (
            navigator as Navigator & { connection?: { saveData?: boolean } }
        ).connection;
        const autoplay =
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
            !connection?.saveData;
        let frame = 0;

        const choose = () => {
            frame = 0;
            const height = window.innerHeight;
            const ideal = height * 0.4;
            const boxes = new Map<number, DOMRect>();
            let best: number | null = null;
            let bestDistance = Number.POSITIVE_INFINITY;
            for (const video of el.querySelectorAll<HTMLElement>(
                '[data-video]',
            )) {
                const box = video.getBoundingClientRect();
                const id = Number(video.dataset.video);
                boxes.set(id, box);
                const visible =
                    Math.min(box.bottom, height) - Math.max(box.top, 0);
                if (visible < box.height * 0.5) continue;
                if (
                    video.dataset.twitch !== undefined &&
                    (box.width < 400 || box.height < 300)
                )
                    continue;
                const distance = Math.abs(box.top + box.height / 2 - ideal);
                if (distance < bestDistance) {
                    best = id;
                    bestDistance = distance;
                }
            }
            setPlaying((prev) => {
                if (prev?.held) {
                    const box = boxes.get(prev.id);
                    if (box && box.bottom > 0 && box.top < height) return prev;
                }
                if (!autoplay || best === null) return null;
                if (prev && !prev.held && prev.id === best) return prev;
                return { id: best, held: false, muted: true };
            });
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(choose);
        };

        schedule();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
        };
    }, [entries, active]);

    const hold = useCallback((id: number) => {
        setPlaying((prev) =>
            prev?.id === id && !prev.held ? { ...prev, held: true } : prev,
        );
    }, []);

    useEffect(() => {
        if (!loggedIn) return;
        const ids = entries
            .map((entry) => entry.item.id)
            .filter((id) => !asked.current.has(id));
        for (const id of ids) asked.current.add(id);
        for (let i = 0; i < ids.length; i += 100) {
            getMyReactions(ids.slice(i, i + 100))
                .then((found) => setMine((prev) => ({ ...prev, ...found })))
                .catch(() => {});
        }
    }, [loggedIn, entries]);

    useEffect(() => {
        const el = sentinel.current;
        if (!el || done || loading || !active) return;
        const fetchMore = () => {
            if (phase === 'mine') return loadMyFeed(oldest ?? undefined);
            if (oldest) return loadMoreFeed(oldest);
            return everyone?.length ? Promise.resolve(everyone) : refreshFeed();
        };
        const observer = new IntersectionObserver(
            (seen) => {
                if (!seen[0].isIntersecting) {
                    waitForScroll.current = false;
                    return;
                }
                if (waitForScroll.current) return;
                setLoading(true);
                fetchMore()
                    .then((more) => {
                        const last = more.length < 50;
                        if (last && phase === 'mine') {
                            setPhase('all');
                            setOldest(null);
                        } else {
                            if (last) setDone(true);
                            if (more.length > 0)
                                setOldest(more[more.length - 1].at);
                        }
                        const held = rest.current;
                        setEntries((prev) => {
                            const known = new Set(
                                prev.flatMap((entry) => [
                                    entry.item.id,
                                    ...entry.earlier.map((item) => item.id),
                                ]),
                            );
                            const hidden = linked([
                                ...prev.map((entry) => entry.item),
                                ...held,
                                ...more,
                            ]);
                            const page = [...held, ...more].filter(
                                (item) =>
                                    !known.has(item.id) &&
                                    !hidden.has(item.id) &&
                                    hasPost(item.kind),
                            );
                            const next = arrange(
                                page,
                                prev,
                                last,
                                phase === 'mine' ? spare(known) : undefined,
                            );
                            rest.current = next.rest;
                            return [...prev, ...next.entries];
                        });
                    })
                    .catch(() => {
                        waitForScroll.current = true;
                    })
                    .finally(() => setLoading(false));
            },
            { rootMargin: '600px 0px' },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [oldest, done, loading, active, phase, everyone]);

    const setCounts = (id: number, reactions: ReactionCounts) =>
        setEntries((prev) =>
            prev.map((entry) =>
                entry.item.id === id
                    ? { ...entry, item: { ...entry.item, reactions } }
                    : entry,
            ),
        );

    const react = async (item: FeedItem, key: ReactionKey | null) => {
        if (!loggedIn) {
            window.location.href = getTwitchOAuthURL({
                returnTo: lead ? `/feed/${lead.id}` : '/feed',
            }).href;
            return;
        }
        const before = mine[item.id] ?? null;
        const counts = item.reactions ?? {};
        const next = { ...counts };
        if (before) next[before] = Math.max(0, (next[before] ?? 0) - 1);
        if (key) next[key] = (next[key] ?? 0) + 1;
        const choose = (value: ReactionKey | null) =>
            setMine((prev) => {
                const copy = { ...prev };
                if (value) copy[item.id] = value;
                else delete copy[item.id];
                return copy;
            });
        choose(key);
        setCounts(item.id, next);
        try {
            setCounts(item.id, await reactToFeedItem(item.id, key));
        } catch {
            choose(before);
            setCounts(item.id, counts);
            toast.error("Couldn't save your reaction.");
        }
    };

    const showNew = (fresh: FeedItem[]) => {
        setEntries((prev) => {
            const known = new Set(
                prev.flatMap((entry) => [
                    entry.item.id,
                    ...entry.earlier.map((item) => item.id),
                ]),
            );
            const hidden = linked([...fresh, ...prev.map((e) => e.item)]);
            const page = fresh.filter(
                (item) =>
                    !known.has(item.id) &&
                    !hidden.has(item.id) &&
                    hasPost(item.kind),
            );
            return [
                ...arrange(page, [], true).entries,
                ...prev.filter((entry) => !hidden.has(entry.item.id)),
            ];
        });
        window.scrollTo({ top: 0 });
    };

    const setCaption = (id: number, caption: string | null) =>
        setEntries((prev) =>
            prev.map((entry) =>
                entry.item.id === id
                    ? { ...entry, item: { ...entry.item, caption } }
                    : entry,
            ),
        );

    const caption = async (item: FeedItem, text: string | null) => {
        const before = item.caption ?? null;
        setCaption(item.id, text);
        const result = await captionFeedItem(item.id, text);
        if ('error' in result) {
            setCaption(item.id, before);
            return result.error;
        }
        setCaption(item.id, result.caption);
        return null;
    };

    const hide = async (id: number) => {
        try {
            await hideFeedItem(id);
            setEntries((prev) => prev.filter((entry) => entry.item.id !== id));
        } catch {
            toast.error("Couldn't hide it.");
        }
    };

    const shown = new Set(
        entries.flatMap((entry) => [
            entry.item.id,
            ...entry.earlier.map((item) => item.id),
        ]),
    );
    const stories = storied(entries);
    const split =
        mode === 'mine' && phase === 'all'
            ? entries.findLastIndex((entry) => entry.item.why) + 1
            : -1;
    const none =
        mode === 'mine' &&
        phase === 'all' &&
        !entries.some((entry) => entry.item.why);

    return (
        <>
            <div className={styles.column}>
                <header className={styles.top}>
                    {lead ? (
                        <Link href="/feed" className={styles.back}>
                            <ArrowLeft size={18} aria-hidden />
                            Feed
                        </Link>
                    ) : (
                        <h1 className={styles.title}>Feed</h1>
                    )}
                </header>
                {tabs}
                {!lead && mode === 'all' && (
                    <NewItemsBar
                        newest={entries[0]?.item.at ?? null}
                        shown={shown}
                        onShow={showNew}
                    />
                )}
                {!lead && (
                    <div className={styles.inlinePace}>
                        <Suspense fallback={null}>
                            <PaceRow pace={pace} />
                        </Suspense>
                    </div>
                )}
                {entries.length === 0 && done && (
                    <p className={styles.empty}>Nothing in the feed yet.</p>
                )}
                {none && (
                    <p className={styles.none}>
                        Follow a runner or a game and their posts show up here.
                    </p>
                )}
                <div ref={list}>
                    {entries.map(({ item, earlier, roundup }, i) => (
                        <Fragment key={item.id}>
                            {((lead && i === 1) || (!none && i === split)) && (
                                <h2 className={styles.more}>
                                    More from the feed
                                </h2>
                            )}
                            {roundup ? (
                                <RoundupPost items={[item, ...earlier]} />
                            ) : (
                                <FeedPost
                                    item={item}
                                    earlier={earlier}
                                    play={{
                                        playing: playing?.id === item.id,
                                        muted: playing?.muted ?? false,
                                        onPlay: () =>
                                            setPlaying({
                                                id: item.id,
                                                held: true,
                                                muted: false,
                                            }),
                                        onHold: () => hold(item.id),
                                    }}
                                    actions={{
                                        mine: mine[item.id] ?? null,
                                        onReact: (key) => react(item, key),
                                        admin,
                                        onHide: () => hide(item.id),
                                        me,
                                        onCaption: (text) =>
                                            caption(item, text),
                                        story: stories.has(item.id),
                                    }}
                                />
                            )}
                        </Fragment>
                    ))}
                </div>
                {done ? (
                    entries.length > 0 && (
                        <p className={styles.end}>You're all caught up.</p>
                    )
                ) : (
                    <div ref={sentinel}>
                        <Skeleton rows={2} />
                    </div>
                )}
            </div>
            <FeedSide entries={entries} pace={pace} />
        </>
    );
}
