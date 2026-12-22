import styles from '../feed.module.scss';
import { Skeleton } from '../skeleton';

export default function Loading() {
    return (
        <div className={styles.layout}>
            <div className={styles.column}>
                <Skeleton rows={4} />
            </div>
        </div>
    );
}
