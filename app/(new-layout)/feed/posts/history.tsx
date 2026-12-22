'use client';

import { useState } from 'react';
import { formatRunTime } from '../format';
import styles from './posts.module.scss';
import { type PostProps, PostShell } from './shell';
import { category, pick } from './text';

function shortMonth(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

export function HistoryPost({ item, actions }: PostProps) {
    const [active, setActive] = useState<number | null>(null);
    const records = item.data.records;
    if (!records || records.length < 2) return null;

    const last = records[records.length - 1];
    const cut = records.findIndex((r) => r.time <= last.time * 2);
    const left = cut > 0 && records.length - cut >= 3 ? cut : 0;
    const drawn = records.slice(left);
    const times = drawn.map((r) => r.time);
    const slowest = Math.max(...times);
    const fastest = Math.min(...times);
    const y = (time: number) =>
        slowest === fastest
            ? 50
            : 6 + ((slowest - time) / (slowest - fastest)) * 88;
    const points = drawn.map((r, i) => ({
        ...r,
        x: (i / (drawn.length - 1)) * 100,
        y: y(r.time),
    }));
    const path = points
        .map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `H${p.x} V${p.y}`))
        .join(' ');
    const holders = new Set(records.map((r) => r.holder)).size;
    const shown = drawn[active ?? drawn.length - 1];
    const firstYear = new Date(records[0].at).getUTCFullYear();
    const first = formatRunTime(records[0].time);
    const now = formatRunTime(last.time);
    const text = pick(item.id, [
        <>
            <b>{records.length} records</b> in {category(item)} since{' '}
            {firstYear}. {first} down to {now}.
        </>,
        <>
            How the {category(item)} record got to <b>{now}</b>.
        </>,
        records.length < 60 ? (
            <>
                <b>{holders} runners</b> have held the {category(item)} record.
                It started at {first}.
            </>
        ) : (
            <>
                The {category(item)} record started at {first}. Now it is{' '}
                <b>{now}</b>.
            </>
        ),
    ]);

    return (
        <PostShell item={item} actions={actions} text={text}>
            <div className={styles.history}>
                <div className={styles.historyNow}>
                    <span className={styles.historyTime}>
                        {formatRunTime(shown.time)}
                    </span>
                    <span>
                        {shown.holder}, {shortMonth(shown.at)}
                    </span>
                </div>
                <div className={styles.chart}>
                    <span className={styles.axisTop}>
                        {formatRunTime(slowest)}
                    </span>
                    <span className={styles.axisBottom}>
                        {formatRunTime(fastest)}
                    </span>
                    <div className={styles.plot}>
                        <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            aria-hidden
                        >
                            <path d={`${path} H100`} />
                        </svg>
                        {points.map((p, i) => (
                            <button
                                key={i}
                                type="button"
                                className={styles.point}
                                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                                aria-pressed={
                                    i === (active ?? drawn.length - 1)
                                }
                                aria-label={`${p.holder}, ${formatRunTime(p.time)}, ${shortMonth(p.at)}`}
                                onMouseEnter={() => setActive(i)}
                                onFocus={() => setActive(i)}
                                onClick={() => setActive(i)}
                            />
                        ))}
                    </div>
                    <span className={styles.axisStart}>
                        {shortMonth(drawn[0].at)}
                    </span>
                    <span className={styles.axisEnd}>
                        {shortMonth(last.at)}
                    </span>
                </div>
                {left > 0 && (
                    <p className={styles.historyNote}>
                        Starts at record {left + 1} of {records.length}
                    </p>
                )}
            </div>
        </PostShell>
    );
}
