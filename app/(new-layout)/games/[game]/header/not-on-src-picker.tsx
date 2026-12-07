'use client';

import type { ResolvedCategory } from '../../../../../types/leaderboards.types';
import styles from './level-picker.module.scss';
import railStyles from './masthead.module.scss';

interface Props {
    categories: ResolvedCategory[];
    label: string;
    activeCategoryName: string;
    onSelect: (name: string) => void;
}

export function NotOnSrcPicker({
    categories,
    label,
    activeCategoryName,
    onSelect,
}: Props) {
    const active = categories.some((c) => c.name === activeCategoryName);

    return (
        <div className={styles.levelPicker}>
            <select
                className={`${railStyles.categorySelect} ${
                    active ? railStyles.categorySelectActive : ''
                }`}
                aria-label={label}
                value={active ? activeCategoryName : ''}
                onChange={(e) => {
                    if (e.target.value === '') return;
                    onSelect(e.target.value);
                }}
            >
                {!active && (
                    <option value="" disabled>
                        Select a category…
                    </option>
                )}
                {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                        {c.display}
                    </option>
                ))}
            </select>
        </div>
    );
}
