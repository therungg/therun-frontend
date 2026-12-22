import { Art, Bar } from './hero';
import { gameHref, type PostProps, PostShell } from './shell';
import { pick } from './text';

export function HotGamePost({ item, actions }: PostProps) {
    const { runners, usualRunners } = item.data;
    if (!runners || !usualRunners) return null;
    const times = Math.round((runners / usualRunners) * 10) / 10;

    const text = pick(item.id, [
        <>
            Having a week: <b>{times}x</b> the usual crowd.
        </>,
        <>
            <b>{times}x</b> the usual runners in the last 7 days.
        </>,
    ]);

    return (
        <PostShell
            item={item}
            actions={actions}
            text={text}
            href={gameHref(item)}
        >
            <Art
                item={item}
                bar={
                    <Bar
                        value={`${runners} runners`}
                        label={`usually ${usualRunners}`}
                    />
                }
            />
        </PostShell>
    );
}
