'use client';

import type { ResolvedCategory } from '../../../../../types/leaderboards.types';
import { useBoardNav } from '../filters/use-board-nav';
import { NotOnSrcPicker } from '../header/not-on-src-picker';
import styles from './overview.module.scss';

interface Props {
    gameSlug: string;
    categories: ResolvedCategory[];
    label: string;
}

export function NotOnSrcSection({ gameSlug, categories, label }: Props) {
    const { navigate } = useBoardNav();

    return (
        <section className={styles.section}>
            <h2 className={styles.sectionHead}>
                <span className={styles.sectionLabel}>
                    {label}
                    <span className={styles.sectionCount}>
                        {categories.length}
                    </span>
                </span>
            </h2>
            <NotOnSrcPicker
                categories={categories}
                label={label}
                activeCategoryName=""
                onSelect={(name) =>
                    navigate(
                        `/games/${encodeURIComponent(gameSlug)}?board=${encodeURIComponent(name)}`,
                        `category:${name}`,
                    )
                }
            />
        </section>
    );
}
