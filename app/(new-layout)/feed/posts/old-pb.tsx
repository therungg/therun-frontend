import { formatDays, formatRunTime } from '../format';
import { type PostProps, PostShell } from './shell';
import { category, monthYear, pick, rankFact } from './text';

export function OldPbPost({ item, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined || !data.previousPb || !data.previousPbAt)
        return null;
    const time = formatRunTime(data.time);
    const cat = category(item);
    const old = formatRunTime(data.previousPb);
    const age = formatDays(
        Math.floor(
            (new Date(item.at).getTime() -
                new Date(data.previousPbAt).getTime()) /
                86_400_000,
        ),
    );
    const year = new Date(data.previousPbAt).getUTCFullYear();

    const text = pick(item.id, [
        <>
            A PB from {year} finally fell. <b>{time}</b> now.
        </>,
        <>
            <b>{age}</b> since the last PB in {cat}. The new one is {time}.
        </>,
        <>
            Beat a PB from {monthYear(data.previousPbAt)}. {old} down to{' '}
            <b>{time}</b>.
        </>,
    ]);

    return (
        <PostShell
            item={item}
            actions={actions}
            text={text}
            facts={[rankFact(item)]}
        />
    );
}
