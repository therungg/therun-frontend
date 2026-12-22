import { convertSplitName } from '~src/components/transformers/split-name';
import type { FeedItemRow } from '../../../types/feed.types';
import { formatDays, formatGap, formatRunTime } from './format';
import { count, place, runnerOf, where } from './posts/text';

export type Headline = { value: string; text: string };

function cut(row: FeedItemRow): string | null {
    const { time, previousPb } = row.data;
    if (time === undefined || !previousPb || previousPb <= time) return null;
    return formatGap(previousPb - time);
}

function ranked(row: FeedItemRow): string | null {
    const { rank, boardSize } = row.data;
    if (!rank) return null;
    return boardSize ? `${place(rank)} of ${boardSize}` : place(rank);
}

export function headline(row: FeedItemRow): Headline {
    const { data } = row;
    const time = data.time !== undefined ? formatRunTime(data.time) : '';
    const gap = cut(row);
    const rank = ranked(row);

    switch (row.kind) {
        case 'wr': {
            const own =
                data.previousHolder?.toLowerCase() ===
                runnerOf(row)?.toLowerCase();
            if (own && gap)
                return {
                    value: time,
                    text: `World record, beat their own by ${gap}`,
                };
            if (data.previousHolder && gap)
                return {
                    value: time,
                    text: `World record, ${gap} under ${data.previousHolder}`,
                };
            return { value: time, text: 'New world record' };
        }
        case 'pb':
        case 'big_cut':
        case 'old_pb':
            return {
                value: time,
                text: gap ? `New PB, ${gap} faster` : 'New PB',
            };
        case 'passed':
            return {
                value: rank ?? time,
                text: data.passedRunner
                    ? `Passed ${data.passedRunner}`
                    : 'Moved up the board',
            };
        case 'revived':
            return {
                value: time,
                text: data.quietDays
                    ? `First verified run in ${formatDays(data.quietDays)}`
                    : 'First verified run in years',
            };
        case 'quick':
        case 'src_run':
            return {
                value: time,
                text: gap
                    ? `${gap} off their old best`
                    : (rank ?? 'Verified run'),
            };
        case 'first_finish':
            return {
                value: time,
                text:
                    data.attempts !== undefined
                        ? `First finish after ${count(data.attempts, 'attempt')}`
                        : 'First finish',
            };
        case 'near_miss':
            return {
                value:
                    data.time !== undefined && data.wr
                        ? formatGap(data.time - data.wr)
                        : time,
                text: 'off the world record',
            };
        case 'died':
            return {
                value:
                    data.diedAt !== undefined ? formatRunTime(data.diedAt) : '',
                text: data.splitName
                    ? `into a run on pace, died at ${convertSplitName(data.splitName)}`
                    : 'into a run on pace',
            };
        case 'milestone':
            return {
                value: data.milestone
                    ? data.milestone.type === 'hours'
                        ? `${data.milestone.value} hours`
                        : count(data.milestone.value, 'attempt')
                    : '',
                text: `of ${row.category?.display ?? row.game.display}`,
            };
        case 'grind':
            return {
                value:
                    data.attempts !== undefined
                        ? count(data.attempts, 'attempt')
                        : '',
                text: 'in one day',
            };
        case 'race': {
            const winner = data.race?.podium[0];
            return {
                value: winner ? formatRunTime(winner.time) : '',
                text: winner
                    ? `${winner.username} won the race`
                    : 'Race finished',
            };
        }
        case 'on_this_day': {
            const years = data.year
                ? new Date(row.at).getUTCFullYear() - data.year
                : null;
            return {
                value: time,
                text: years
                    ? `The world record ${years === 1 ? 'a year' : `${years} years`} ago today`
                    : 'The world record on this day',
            };
        }
        case 'history': {
            const records = data.records ?? [];
            const last = records[records.length - 1];
            return {
                value: last ? formatRunTime(last.time) : '',
                text: `${count(records.length, 'record')} since ${records[0] ? new Date(records[0].at).getUTCFullYear() : ''}`,
            };
        }
        case 'quiz':
            return { value: '?', text: 'Guess the world record' };
        case 'hot_game':
            return {
                value: `${data.runners ?? 0} runners`,
                text: `this week, usually ${data.usualRunners ?? 0}`,
            };
        default:
            return { value: time, text: '' };
    }
}

export function shareTitle(row: FeedItemRow): string {
    const who = runnerOf(row) ?? row.game.display;
    const { value, text } = headline(row);
    const line =
        text && text[0] === text[0].toUpperCase()
            ? [text, value].filter(Boolean).join(' · ')
            : [value, text].filter(Boolean).join(' ');
    return `${who}: ${line}`;
}

export function shareDescription(row: FeedItemRow): string {
    const line = [row.game.display, where(row)].filter(Boolean).join(' · ');
    return row.caption ? `${row.caption} · ${line}` : line;
}
