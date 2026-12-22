import { bigWr } from '../arrange';
import { formatDays, formatGap, formatRunTime } from '../format';
import { Art, Bar, Video, videoOf } from './hero';
import styles from './posts.module.scss';
import { type PostProps, PostShell } from './shell';
import { pick, runnerOf } from './text';

export function WrPost({ item, play, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined) return null;
    const time = formatRunTime(data.time);
    const gold = bigWr(item);
    const art = gold && item.game.art;
    const old =
        data.previousPb && data.previousPb > data.time ? data.previousPb : null;
    const gap = old ? formatGap(old - data.time) : null;
    const holder = data.previousHolder;
    const own =
        holder && holder.toLowerCase() === runnerOf(item)?.toLowerCase();
    const stood =
        data.stoodDays !== undefined && data.stoodDays > 0
            ? formatDays(data.stoodDays)
            : null;

    const long = (data.stoodDays ?? 0) >= 365;
    const tiny = old !== null && old - data.time < 100;
    const by = gap && (
        <>
            {' '}
            by <b>{gap}</b>
        </>
    );

    let text: React.ReactNode = null;
    if (own) {
        text =
            gap && long ? (
                <>
                    Beat their own record by <b>{gap}</b>. It stood for {stood}.
                </>
            ) : gap ? (
                <>
                    Beat their own record by <b>{gap}</b>.
                </>
            ) : null;
    } else if (holder && long) {
        text = pick(item.id, [
            <>
                {holder}'s record stood for <b>{stood}</b>
                {gap && (
                    <>
                        . This beats it by <b>{gap}</b>
                    </>
                )}
                .
            </>,
            <>
                Takes the record from {holder}
                {by}. It stood for <b>{stood}</b>.
            </>,
        ]);
    } else if (holder) {
        const options = [
            <>
                Takes the record from {holder}
                {by}.
            </>,
        ];
        if (gap) {
            options.push(
                <>
                    <b>{gap}</b> under {holder}'s record.
                </>,
                <>
                    Passes {holder} for the record by <b>{gap}</b>.
                </>,
            );
        }
        if (stood && !tiny) {
            options.push(
                <>
                    {holder}'s record stood for <b>{stood}</b>.
                </>,
                <>
                    {holder} held it for <b>{stood}</b>. Not any more.
                </>,
            );
        }
        text = pick(item.id, options);
    }

    if (!videoOf(item) && !art && gold) {
        text = (
            <>
                <span className={styles.wrHead}>
                    <span className={styles.wrBadge}>WR</span>
                    <span
                        className={`${styles.value} ${styles.goldText} ${styles.wrTime}`}
                    >
                        {time}
                    </span>
                </span>
                {text}
            </>
        );
    } else if (!videoOf(item) && !art) {
        text = (
            <>
                World record: <b>{time}</b>.
                {holder && !own && ` Takes it from ${holder}.`}
                {own && gap && ` Beat their own by ${gap}.`}
            </>
        );
    }

    const bar = (
        <>
            <span className={gold ? styles.wrBadge : styles.wrMark}>WR</span>
            <Bar
                value={time}
                tone={gold ? `${styles.goldText} ${styles.wrTime}` : undefined}
                label={old ? <s>{formatRunTime(old)}</s> : undefined}
            />
        </>
    );

    return (
        <PostShell item={item} actions={actions} quote={data.quote} text={text}>
            {videoOf(item) ? (
                <Video item={item} play={play} bar={bar} />
            ) : (
                art && <Art item={item} bar={bar} />
            )}
        </PostShell>
    );
}
