import { formatDays, formatGap, formatRunTime } from '../format';
import { type PostProps, PostShell } from './shell';
import { category, pick, rankFact } from './text';

export function BigCutPost({ item, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined || !data.previousPb) return null;
    const time = formatRunTime(data.time);
    const cat = category(item);
    const old = formatRunTime(data.previousPb);
    const cut = formatGap(data.previousPb - data.time);
    const percent = Math.round(
        ((data.previousPb - data.time) / data.previousPb) * 100,
    );
    const age = data.previousPbAt
        ? Math.floor(
              (new Date(item.at).getTime() -
                  new Date(data.previousPbAt).getTime()) /
                  86_400_000,
          )
        : null;

    const text = pick(item.id, [
        <>
            <b>{cut}</b> off the PB in one run. {old} to {time}.
        </>,
        <>
            Cut the PB from {old} to <b>{time}</b>.
        </>,
        <>
            Old PB {old}, new PB <b>{time}</b>. {percent}% faster.
        </>,
        age !== null && age >= 2 ? (
            <>
                The PB from {formatDays(age)} ago is gone. <b>{cut}</b> faster,
                now {time}.
            </>
        ) : (
            <>
                {old} down to <b>{time}</b> in {cat}.
            </>
        ),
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
