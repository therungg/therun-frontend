import type { FeedItem } from '../../../../types/feed.types';
import { formatGap, formatRunTime } from '../format';
import { pick } from './text';

export function oldBest(item: FeedItem): React.ReactNode {
    const { time, previousPb } = item.data;
    if (time === undefined || !previousPb || previousPb <= time) return null;
    const gap = formatGap(previousPb - time);
    const old = formatRunTime(previousPb);

    return pick(item.id, [
        <>
            <b>{gap}</b> off their old best.
        </>,
        <>
            Their old best was {old}. This one is <b>{gap}</b> faster.
        </>,
        <>
            Beat their own best of {old} by <b>{gap}</b>.
        </>,
        <>
            <b>{gap}</b> faster than their best run before this.
        </>,
    ]);
}
