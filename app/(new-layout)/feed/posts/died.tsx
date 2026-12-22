import { convertSplitName } from '~src/components/transformers/split-name';
import { formatGap, formatRunTime } from '../format';
import styles from './posts.module.scss';
import { type PostProps, PostShell } from './shell';
import { SplitStrip } from './split-strip';
import { count, pick, place } from './text';

export function DiedPost({ item, actions }: PostProps) {
    const { data } = item;
    if (data.diedAt === undefined) return null;
    const offWr =
        data.pace !== undefined && data.wr ? data.pace - data.wr : null;
    const nearWr =
        offWr !== null && data.wr !== undefined && offWr <= data.wr * 0.005;
    const at = data.splitName ? ` at ${convertSplitName(data.splitName)}` : '';
    const when = formatRunTime(data.diedAt);
    const ahead =
        data.previousPb && data.pace !== undefined
            ? data.previousPb - data.pace
            : 0;
    const left =
        data.splitCount !== undefined && data.deltas
            ? data.splitCount - data.deltas.length
            : 0;

    let text: React.ReactNode;
    if (nearWr && offWr > 0) {
        text = (
            <>
                {when} in, heading for <b>{formatGap(offWr)}</b> off the world
                record. Died{at}.
            </>
        );
    } else if (nearWr) {
        text = pick(item.id, [
            <>
                Died on <b>WR pace</b>
                {at}.
            </>,
            <>
                {when} into a WR paced run. Then it ended{at}.
            </>,
        ]);
    } else if (data.rank) {
        text = (
            <>
                Died{at}, on pace for <b>{place(data.rank)}</b>.
            </>
        );
    } else if (ahead > 0 && left === 1) {
        text = (
            <>
                <b>{formatGap(ahead)}</b> ahead of the PB. Died on the last
                split.
            </>
        );
    } else if (ahead > 0 && left > 1) {
        text = (
            <>
                <b>{formatGap(ahead)}</b> ahead of the PB. Died{at} with{' '}
                {count(left, 'split')} to go.
            </>
        );
    } else {
        text = pick(item.id, [
            <>
                Died{at} on <b>PB pace</b>.
            </>,
            <>
                A PB paced run ended{at}, {when} in.
            </>,
        ]);
    }

    return (
        <PostShell item={item} actions={actions} text={text}>
            {data.deltas && data.splitCount !== undefined && (
                <div className={styles.diedBox}>
                    <SplitStrip
                        deltas={data.deltas}
                        splitCount={data.splitCount}
                    />
                </div>
            )}
        </PostShell>
    );
}
