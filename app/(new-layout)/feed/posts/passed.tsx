import { formatGap, formatRunTime } from '../format';
import { oldBest } from './old-best';
import { type PostProps, PostShell } from './shell';
import { category, pick, place } from './text';

export function PassedPost({ item, actions }: PostProps) {
    const { data } = item;
    if (!data.passedRunner || !data.rank) return null;
    const gap = data.margin !== undefined ? formatGap(data.margin) : null;
    const rank = place(data.rank);
    const of = data.boardSize ? ` of ${data.boardSize}` : '';

    const text = pick(item.id, [
        <>
            Took <b>{rank}</b> from {data.passedRunner}
            {gap && ` by ${gap}`}.
        </>,
        gap ? (
            <>
                <b>{gap}</b> ahead of {data.passedRunner}. That is {rank}
                {of} in {category(item)}.
            </>
        ) : (
            <>
                Ahead of {data.passedRunner}, now <b>{rank}</b>
                {of}.
            </>
        ),
        <>
            {data.passedRunner} drops to {place(data.rank + 1)}, this run is{' '}
            <b>{rank}</b>
            {of}.
        </>,
    ]);

    return (
        <PostShell
            item={item}
            actions={actions}
            quote={data.quote}
            text={
                <>
                    {text} {oldBest(item)}
                </>
            }
            facts={[
                data.time !== undefined
                    ? { value: formatRunTime(data.time), label: 'time' }
                    : null,
            ]}
        />
    );
}
