import styles from './feed.module.scss';

export function Skeleton({ rows }: { rows: number }) {
    return (
        <div aria-hidden>
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className={styles.ghost}>
                    <span className={styles.ghostAvatar} />
                    <span className={styles.ghostLines}>
                        <span style={{ width: '45%' }} />
                        <span style={{ width: i % 2 ? '70%' : '90%' }} />
                        <span style={{ width: i % 2 ? '35%' : '55%' }} />
                    </span>
                </div>
            ))}
        </div>
    );
}
