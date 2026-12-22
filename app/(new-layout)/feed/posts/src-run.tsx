import { formatRunTime } from '../format';
import { Bar, Video, videoOf } from './hero';
import { oldBest } from './old-best';
import { type PostProps, PostShell } from './shell';
import { category, place } from './text';

export function SrcRunPost({ item, play, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined) return null;
    const time = formatRunTime(data.time);
    const rank = data.rank ? place(data.rank) : null;
    const of = data.boardSize ? ` of ${data.boardSize}` : '';
    const cat = category(item);

    if (!videoOf(item)) {
        return (
            <PostShell
                item={item}
                actions={actions}
                quote={data.quote}
                text={
                    <>
                        <b>{time}</b>
                        {cat !== 'this board' && ` in ${cat}`}
                        {rank && `, ${rank}${of}`}. {oldBest(item)}
                    </>
                }
            />
        );
    }

    return (
        <PostShell
            item={item}
            actions={actions}
            quote={data.quote}
            text={oldBest(item)}
        >
            <Video
                item={item}
                play={play}
                bar={
                    <Bar
                        value={time}
                        label={rank ? `${rank}${of}` : undefined}
                    />
                }
            />
        </PostShell>
    );
}
