'use client';

import { useEffect, useRef, useState } from 'react';
import type { IconType } from 'react-icons';
import {
    PiFire,
    PiHandsClapping,
    PiMedal,
    PiSkull,
    PiSmiley,
} from 'react-icons/pi';
import type {
    FeedItemKind,
    ReactionCounts,
    ReactionKey,
} from '../../../../types/feed.types';
import styles from './posts.module.scss';

export const REACTIONS: {
    key: ReactionKey;
    emoji: string;
    name: string;
    Icon: IconType;
}[] = [
    { key: 'gg', emoji: '👏', name: 'GG', Icon: PiHandsClapping },
    { key: 'fire', emoji: '🔥', name: 'Insane', Icon: PiFire },
    { key: 'rip', emoji: '💀', name: 'RIP', Icon: PiSkull },
    { key: 'lol', emoji: '😂', name: 'Haha', Icon: PiSmiley },
    { key: 'respect', emoji: '🫡', name: 'Respect', Icon: PiMedal },
];

const KIND_REACTION: Partial<Record<FeedItemKind, ReactionKey>> = {
    died: 'rip',
    near_miss: 'rip',
    wr: 'fire',
    milestone: 'respect',
    grind: 'respect',
    on_this_day: 'respect',
    history: 'respect',
};

export function defaultReaction(kind: FeedItemKind): ReactionKey {
    return KIND_REACTION[kind] ?? 'gg';
}

function reaction(key: ReactionKey) {
    return REACTIONS.find((r) => r.key === key) ?? REACTIONS[0];
}

function motion() {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

export function Reactions({
    counts,
    mine,
    fallback,
    onReact,
}: {
    counts: ReactionCounts;
    mine: ReactionKey | null;
    fallback: ReactionKey;
    onReact: (key: ReactionKey | null) => void;
}) {
    const [open, setOpen] = useState(false);
    const [hot, setHot] = useState<ReactionKey | null>(null);
    const [byKeyboard, setByKeyboard] = useState(false);
    const wrap = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const face = useRef<HTMLSpanElement>(null);
    const total = useRef<HTMLSpanElement>(null);
    const ring = useRef<HTMLSpanElement>(null);
    const options = useRef<(HTMLButtonElement | null)[]>([]);
    const timer = useRef<number | undefined>(undefined);
    const pressing = useRef(false);
    const skipClick = useRef(false);
    const hotKey = useRef<ReactionKey | null>(null);

    const used = REACTIONS.filter((r) => (counts[r.key] ?? 0) > 0)
        .sort((a, b) => (counts[b.key] ?? 0) - (counts[a.key] ?? 0))
        .slice(0, 3);
    const sum = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
    const shown = reaction(mine ?? fallback);

    useEffect(() => {
        if (!open) return;
        const outside = (e: PointerEvent) => {
            if (!wrap.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);

    useEffect(() => {
        if (!open || !byKeyboard) return;
        const start = REACTIONS.findIndex((r) => r.key === (mine ?? fallback));
        options.current[start]?.focus();
    }, [open, byKeyboard, mine, fallback]);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const choose = (key: ReactionKey | null, jump = false) => {
        setOpen(false);
        setHot(null);
        if (motion()) {
            if (key) {
                face.current?.animate(
                    jump
                        ? [
                              { transform: 'translateY(-36px) scale(1.6)' },
                              { transform: 'translateY(0) scale(0.8)' },
                              { transform: 'scale(1.2)' },
                              { transform: 'scale(1)' },
                          ]
                        : [
                              { transform: 'scale(1)' },
                              { transform: 'scale(0.7)' },
                              { transform: 'scale(1.2)' },
                              { transform: 'scale(1)' },
                          ],
                    { duration: 600, easing: EASE },
                );
                ring.current?.animate(
                    [
                        { opacity: 0, transform: 'scale(0)' },
                        { opacity: 0.5, offset: 0.3 },
                        { opacity: 0, transform: 'scale(1.6)' },
                    ],
                    { duration: 600, easing: EASE },
                );
            }
            total.current?.animate(
                [
                    {
                        opacity: 0,
                        transform: `translateY(${key ? 18 : -18}px)`,
                    },
                    { opacity: 1, transform: 'translateY(0)' },
                ],
                { duration: 400, easing: EASE },
            );
        }
        onReact(key);
    };

    const hoverIn = (e: React.PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        window.clearTimeout(timer.current);
        if (!open) {
            timer.current = window.setTimeout(() => {
                setByKeyboard(false);
                setOpen(true);
            }, 300);
        }
    };

    const hoverOut = (e: React.PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOpen(false), 250);
    };

    const pressDown = (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse') return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
            pressing.current = true;
            skipClick.current = true;
            setByKeyboard(false);
            setOpen(true);
        }, 350);
    };

    const pressMove = (e: React.PointerEvent) => {
        if (!pressing.current) return;
        const target = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLElement>('[data-reaction]');
        hotKey.current =
            (target?.dataset.reaction as ReactionKey | undefined) ?? null;
        setHot(hotKey.current);
    };

    const pressUp = () => {
        window.clearTimeout(timer.current);
        if (!pressing.current) return;
        pressing.current = false;
        if (hotKey.current) choose(hotKey.current, true);
        hotKey.current = null;
    };

    const tap = () => {
        if (skipClick.current) {
            skipClick.current = false;
            return;
        }
        choose(mine ? null : fallback);
    };

    const buttonKey = (e: React.KeyboardEvent) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        setByKeyboard(true);
        setOpen(true);
    };

    const optionKey = (e: React.KeyboardEvent, i: number) => {
        const move =
            e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (move) {
            e.preventDefault();
            options.current[
                (i + move + REACTIONS.length) % REACTIONS.length
            ]?.focus();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            setOpen(false);
            button.current?.focus();
        }
    };

    return (
        <div
            ref={wrap}
            className={styles.reactions}
            onPointerEnter={hoverIn}
            onPointerLeave={hoverOut}
        >
            {open && (
                <div className={styles.picker}>
                    <div className={styles.pickerRow} role="menu">
                        {REACTIONS.map((r, i) => (
                            <button
                                key={r.key}
                                ref={(el) => {
                                    options.current[i] = el;
                                }}
                                type="button"
                                role="menuitem"
                                data-reaction={r.key}
                                className={`${styles.emoji} ${hot === r.key ? styles.hot : ''} ${mine === r.key ? styles.picked : ''}`}
                                style={{ '--i': i } as React.CSSProperties}
                                title={r.name}
                                aria-label={r.name}
                                onClick={() =>
                                    choose(mine === r.key ? null : r.key, true)
                                }
                                onKeyDown={(e) => optionKey(e, i)}
                            >
                                {r.emoji}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            <button
                ref={button}
                type="button"
                className={`${styles.act} ${styles.react}`}
                aria-label={
                    mine ? `${reaction(mine).name}, tap to remove` : shown.name
                }
                aria-haspopup="menu"
                aria-expanded={open}
                title={shown.name}
                onClick={tap}
                onKeyDown={buttonKey}
                onPointerDown={pressDown}
                onPointerMove={pressMove}
                onPointerUp={pressUp}
                onPointerCancel={() => {
                    window.clearTimeout(timer.current);
                    pressing.current = false;
                }}
                onContextMenu={(e) => e.preventDefault()}
            >
                <span ref={ring} className={styles.ring} aria-hidden />
                <span ref={face} className={styles.face} aria-hidden>
                    {mine ? shown.emoji : <shown.Icon size={18} />}
                </span>
                {sum === 0 && !mine && (
                    <span className={styles.reactWord}>{shown.name}</span>
                )}
            </button>
            <span
                className={styles.summary}
                aria-label={sum ? `${sum} reactions` : undefined}
            >
                {sum > 0 && (
                    <span className={styles.used} aria-hidden>
                        {used.map((r) => r.emoji).join('')}
                    </span>
                )}
                <span ref={total} className={styles.total}>
                    {sum > 0 ? sum : ''}
                </span>
            </span>
        </div>
    );
}
