import { pbDays, showsArt } from '../arrange';
import { formatDays, formatGap, formatRunTime } from '../format';
import { Art, Bar } from './hero';
import styles from './posts.module.scss';
import { type PostProps, PostShell } from './shell';
import { category, hash, place } from './text';

function nth(n: number): string {
    return ['Second', 'Third', 'Fourth', 'Fifth'][n - 2] ?? `${n}th`;
}

function span(from: string, to: string): string {
    const hours = Math.ceil(
        (new Date(to).getTime() - new Date(from).getTime()) / 3_600_000,
    );
    if (hours <= 1) return 'an hour';
    if (hours < 48) return `${hours} hours`;
    return `${Math.ceil(hours / 24)} days`;
}

export function PbPost({ item, earlier, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined) return null;
    const time = formatRunTime(data.time);
    const first = earlier[earlier.length - 1];
    const week = item.context?.kind === 'pb' ? item.context.count : 0;
    const merged = earlier.length > 0 && week <= earlier.length + 1;
    const old = (merged ? first?.data.previousPb : null) ?? data.previousPb;
    const cut = old && old > data.time ? old - data.time : 0;
    const gap = cut ? formatGap(cut) : null;
    const cat = category(item);
    const days = merged ? null : pbDays(item);
    const behind = data.wr && data.wr < data.time ? data.time - data.wr : null;
    const rank =
        data.rank && data.boardSize && !(data.rankEstimate && data.rank === 1)
            ? `${data.rankEstimate ? 'about ' : ''}${place(data.rank)} of ${data.boardSize.toLocaleString('en-US')}`
            : null;

    let text: React.ReactNode;
    if (merged && first) {
        text = (
            <>
                {nth(earlier.length + 1)} PB in {span(first.at, item.at)}.
            </>
        );
    } else if (days !== null && days >= 365) {
        text = <>First PB in {formatDays(days)}.</>;
    } else if (days !== null && days >= 60) {
        text = (
            <>
                The old PB stood for <b>{formatDays(days)}</b>.
            </>
        );
    } else if (behind && data.wr && behind <= data.wr * 0.02) {
        text = (
            <>
                <b>{formatGap(behind)}</b> off the world record.
            </>
        );
    } else if (old && cut >= old * 0.05) {
        text = (
            <>
                Took <b>{gap}</b> off in one go.
            </>
        );
    } else if (gap && hash(item.id) % 2 === 0) {
        text = (
            <>
                <b>{gap}</b> off the PB in {cat}.
            </>
        );
    } else {
        text = <>New PB in {cat}.</>;
    }

    const bar = (
        <>
            <Bar
                value={time}
                label={old && cut > 0 ? <s>{formatRunTime(old)}</s> : undefined}
            />
            {rank && <span className={styles.barLabel}>{rank}</span>}
        </>
    );

    return (
        <PostShell item={item} actions={actions} text={text} context={!merged}>
            {showsArt(item) ? (
                <Art item={item} bar={bar} />
            ) : (
                <div className={styles.times}>{bar}</div>
            )}
        </PostShell>
    );
}
