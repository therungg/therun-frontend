import { formatDelta } from '~src/components/live/commentary-drawer/format';
import styles from './posts.module.scss';

export function SplitStrip({
    deltas,
    splitCount,
}: {
    deltas: (number | null)[];
    splitCount: number;
}) {
    const max = Math.max(1, ...deltas.map((d) => Math.abs(d ?? 0)));
    const last = deltas.findLast((d) => d !== null) ?? null;
    const count = Math.max(splitCount, deltas.length + 1);
    const gap = count > 60 ? styles.thin : count > 20 ? styles.narrow : '';

    return (
        <div className={styles.strip}>
            <div className={`${styles.bars} ${gap}`} aria-hidden>
                {Array.from({ length: count }, (_, i) => {
                    if (i > deltas.length) {
                        return <span key={i} className={styles.unreached} />;
                    }
                    if (i === deltas.length) {
                        return <span key={i} className={styles.died} />;
                    }
                    const d = deltas[i];
                    const tone =
                        d === null ? '' : d < 0 ? styles.ahead : styles.behind;
                    const size =
                        d === null ? 0.15 : Math.max(0.15, Math.abs(d) / max);
                    return (
                        <span
                            key={i}
                            className={tone}
                            style={{ '--h': size } as React.CSSProperties}
                        />
                    );
                })}
            </div>
            <div className={styles.stripInfo}>
                <span>
                    Split {deltas.length + 1} of {count}
                </span>
                {last !== null && (
                    <span>
                        <span
                            className={
                                last < 0 ? styles.aheadText : styles.behindText
                            }
                        >
                            {formatDelta(last).text}
                        </span>{' '}
                        on PB
                    </span>
                )}
            </div>
        </div>
    );
}
