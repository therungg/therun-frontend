import { formatGap, formatRunTime } from '../format';
import { Bar, Video } from './hero';
import styles from './posts.module.scss';
import { type PostProps, PostShell } from './shell';
import { pick } from './text';

export function NearMissPost({ item, earlier, play, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined || !data.wr) return null;
    const gap = formatGap(data.time - data.wr);
    const again = earlier.length > 0 ? 'Close again. ' : '';

    const text = pick(item.id, [
        <>
            {again}
            <b>{gap}</b> off the world record.
        </>,
        <>
            {again}Missed the record by <b>{gap}</b>.
        </>,
        <>
            {again}
            <b>{gap}</b> away from first.
        </>,
    ]);

    return (
        <PostShell
            item={item}
            actions={actions}
            text={text}
            facts={[{ value: formatRunTime(data.time), label: 'time' }]}
        >
            <Video
                item={item}
                play={play}
                bar={
                    <Bar
                        value={formatRunTime(data.time)}
                        label={`WR ${formatRunTime(data.wr)}`}
                        tone={styles.close}
                    />
                }
            />
        </PostShell>
    );
}
