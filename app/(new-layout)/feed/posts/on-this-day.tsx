import { formatGap, formatRunTime } from '../format';
import { Bar, Video, videoOf } from './hero';
import { type PostProps, PostShell } from './shell';
import { pick } from './text';

export function OnThisDayPost({ item, play, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined || !data.year) return null;
    const time = formatRunTime(data.time);
    const years = new Date(item.at).getUTCFullYear() - data.year;
    const ago = years === 1 ? 'A year' : `${years} years`;
    const dropped = data.wr && data.wr < data.time ? data.wr : null;
    const video = videoOf(item);

    const text = dropped ? (
        pick(item.id, [
            <>
                The world record on this day, {ago.toLowerCase()} ago. It has
                dropped <b>{formatGap(data.time - dropped)}</b> since.
            </>,
            <>
                {ago} ago today this was the record. Now it is{' '}
                <b>{formatRunTime(dropped)}</b>.
            </>,
        ])
    ) : data.wr === data.time ? (
        <>
            {ago} ago today this became the record. <b>It still stands.</b>
        </>
    ) : (
        <>The world record on this day, {ago.toLowerCase()} ago.</>
    );

    return (
        <PostShell
            item={item}
            actions={actions}
            quote={data.quote}
            text={
                video ? (
                    text
                ) : (
                    <>
                        {text} The time was <b>{time}</b>.
                    </>
                )
            }
        >
            {video && (
                <Video
                    item={item}
                    play={play}
                    bar={<Bar value={time} label={`WR in ${data.year}`} />}
                />
            )}
        </PostShell>
    );
}
