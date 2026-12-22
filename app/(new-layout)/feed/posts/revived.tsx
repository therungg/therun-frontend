import { formatDays, formatRunTime } from '../format';
import { Art, Bar, Video, videoOf } from './hero';
import { type PostProps, PostShell } from './shell';
import { pick, place } from './text';

export function RevivedPost({ item, play, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined || !data.quietDays) return null;
    const quiet = formatDays(data.quietDays);
    const since = new Date(
        new Date(item.at).getTime() - data.quietDays * 86_400_000,
    ).getUTCFullYear();

    const text = pick(item.id, [
        <>
            Nobody had a verified run here since <b>{since}</b>.
        </>,
        <>
            This board sat quiet for <b>{quiet}</b>.
        </>,
    ]);

    const bar = (
        <Bar
            value={formatRunTime(data.time)}
            label={
                data.rank
                    ? `${place(data.rank)}, first run in ${quiet}`
                    : `first run in ${quiet}`
            }
        />
    );

    return (
        <PostShell
            item={item}
            actions={actions}
            quote={data.quote}
            text={text}
            facts={[{ value: formatRunTime(data.time), label: 'time' }]}
        >
            {videoOf(item) ? (
                <Video item={item} play={play} bar={bar} />
            ) : (
                <Art item={item} bar={bar} />
            )}
        </PostShell>
    );
}
