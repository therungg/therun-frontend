import { formatRunTime } from '../format';
import { Bar, Video } from './hero';
import { oldBest } from './old-best';
import { type PostProps, PostShell } from './shell';
import { place } from './text';

export function QuickPost({ item, play, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined) return null;
    const rank = data.rank ? place(data.rank) : null;
    const of = data.boardSize ? ` of ${data.boardSize}` : '';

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
                loop
                bar={
                    <Bar
                        value={formatRunTime(data.time)}
                        label={rank ? `${rank}${of}` : 'the whole run'}
                    />
                }
            />
        </PostShell>
    );
}
