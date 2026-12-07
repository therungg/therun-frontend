'use client';

import {
    Calendar3,
    CameraVideo,
    CheckCircle,
    Clipboard2Data,
    Controller,
    Globe2,
    ListOl,
} from 'react-bootstrap-icons';
import { countries } from '~src/common/countries';
import type {
    BoardFacets,
    VariableRow,
} from '../../../../../types/leaderboards.types';
import mastheadStyles from '../header/masthead.module.scss';
import type { VideoFilter } from './builtin-params';
import { draftCount, type FilterDraft } from './filter-draft';
import { toggleFilterValue } from './filter-values';
import styles from './filters-popover.module.scss';

interface Props {
    draft: FilterDraft;
    onChange: (d: FilterDraft) => void;
    onApply: () => void;
    onReset: () => void;
    dirty: boolean;
    facets: BoardFacets;
    hideVerified: boolean;
    filterDefs: VariableRow[];
    isPending: boolean;
    /** Which foot button started the navigation that is still in flight, else
     * null. The sheet stays open and locked until it lands. */
    submitting?: 'apply' | 'reset' | null;
}

const VIDEO: Array<{ value: VideoFilter | ''; label: string }> = [
    { value: '', label: 'Any' },
    { value: 'required', label: 'Required' },
    { value: 'missing', label: 'Missing' },
];

function Segmented<T extends string>({
    id,
    value,
    options,
    onChange,
}: {
    id: string;
    value: T;
    options: Array<{ value: T; label: string }>;
    onChange: (v: T) => void;
}) {
    return (
        <div
            className={styles.segmented}
            role="radiogroup"
            aria-labelledby={id}
        >
            {options.map((o) => (
                <button
                    key={o.value || 'any'}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    className={`${styles.segment} ${value === o.value ? styles.segmentOn : ''}`}
                    onClick={() => onChange(o.value)}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

/**
 * The panel body: draft in, callbacks out. It never touches the URL — the
 * popover owns that, on Apply — so a reader can change five things and the
 * board only moves once.
 */
export function FiltersSheet({
    draft,
    onChange,
    onApply,
    onReset,
    dirty,
    facets,
    hideVerified,
    filterDefs,
    isPending,
    submitting = null,
}: Props) {
    const b = draft.builtins;
    const setB = (patch: Partial<FilterDraft['builtins']>) =>
        onChange({ ...draft, builtins: { ...b, ...patch } });
    const toggleVar = (key: string, value: string) => {
        const next = toggleFilterValue(draft.varFilters[key] ?? [], value);
        const varFilters = { ...draft.varFilters };
        if (next.length) varFilters[key] = next;
        else delete varFilters[key];
        onChange({ ...draft, varFilters });
    };
    const today = new Date().toISOString().slice(0, 10);
    const names = countries() as Record<string, string>;
    // One platform is not a choice — every run on the board carries it, so
    // the group would filter nothing. Rendered in the order the facet gives
    // (most-used first), not sorted.
    const platforms = facets.platforms ?? [];
    const togglePlatform = (value: string) => {
        const current = b.playedon;
        setB({
            playedon: current.includes(value)
                ? current.filter((p) => p !== value)
                : [...current, value],
        });
    };
    const countryOptions = facets.countries
        .map((code) => ({ code, name: names[code] ?? code }))
        .sort((a, b) => a.name.localeCompare(b.name));

    return (
        <div
            className={`${styles.sheet} ${submitting ? styles.sheetSubmitting : ''}`}
            aria-busy={submitting ? true : undefined}
        >
            {/* The draft controls are dead weight until the write they are
                waiting on lands — a change made now would be lost. */}
            <div className={styles.grid} inert={submitting != null}>
                {!hideVerified && (
                    <section className={styles.group}>
                        <h3 className={styles.groupLabel} id="flt-verified">
                            <CheckCircle size={13} aria-hidden />
                            Verification
                        </h3>
                        <Segmented
                            id="flt-verified"
                            value={b.verified ? 'verified' : 'all'}
                            options={[
                                { value: 'all', label: 'All runs' },
                                { value: 'verified', label: 'Verified only' },
                            ]}
                            onChange={(v) =>
                                setB({ verified: v === 'verified' })
                            }
                        />
                    </section>
                )}
                <section className={styles.group}>
                    <h3 className={styles.groupLabel} id="flt-allruns">
                        <ListOl size={13} aria-hidden />
                        Runs
                    </h3>
                    <Segmented
                        id="flt-allruns"
                        value={b.allruns ? 'every' : 'best'}
                        options={[
                            { value: 'best', label: 'Best per runner' },
                            { value: 'every', label: 'Every run' },
                        ]}
                        onChange={(v) => setB({ allruns: v === 'every' })}
                    />
                </section>
                <section className={styles.group}>
                    <h3 className={styles.groupLabel} id="flt-video">
                        <CameraVideo size={13} aria-hidden />
                        Video
                    </h3>
                    <Segmented
                        id="flt-video"
                        value={b.video ?? ''}
                        options={VIDEO}
                        onChange={(v) => setB({ video: v || null })}
                    />
                </section>
                <section className={styles.group}>
                    <h3 className={styles.groupLabel} id="flt-splits">
                        <Clipboard2Data size={13} aria-hidden />
                        Splits
                    </h3>
                    <Segmented
                        id="flt-splits"
                        value={b.splits ? 'has' : 'any'}
                        options={[
                            { value: 'any', label: 'Any' },
                            { value: 'has', label: 'Has splits' },
                        ]}
                        onChange={(v) => setB({ splits: v === 'has' })}
                    />
                </section>
                <section className={styles.group}>
                    <h3 className={styles.groupLabel}>
                        <Calendar3 size={13} aria-hidden />
                        Date range
                    </h3>
                    <div className={styles.dates}>
                        <label className={styles.dateField}>
                            <span>From</span>
                            <input
                                type="date"
                                value={b.from ?? ''}
                                min={facets.minDate ?? undefined}
                                max={b.to ?? today}
                                onChange={(e) =>
                                    setB({ from: e.target.value || null })
                                }
                            />
                        </label>
                        <span className={styles.dash} aria-hidden>
                            –
                        </span>
                        <label className={styles.dateField}>
                            <span>To</span>
                            <input
                                type="date"
                                value={b.to ?? ''}
                                min={b.from ?? facets.minDate ?? undefined}
                                max={today}
                                onChange={(e) =>
                                    setB({ to: e.target.value || null })
                                }
                            />
                        </label>
                    </div>
                    <p className={styles.hint}>
                        The board as it stood, counting only runs finished in
                        this range.
                    </p>
                </section>
                {facets.countries.length > 0 && (
                    <section className={styles.group}>
                        <label
                            className={styles.groupLabel}
                            htmlFor="flt-country"
                        >
                            <Globe2 size={13} aria-hidden />
                            Country
                        </label>
                        <select
                            id="flt-country"
                            className={styles.select}
                            value={b.country ?? ''}
                            onChange={(e) =>
                                setB({ country: e.target.value || null })
                            }
                        >
                            <option value="">Any</option>
                            {countryOptions.map((c) => (
                                <option key={c.code} value={c.code}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </section>
                )}
                {platforms.length > 1 && (
                    <section className={`${styles.group} ${styles.groupWide}`}>
                        <h3 className={styles.groupLabel}>
                            <Controller size={13} aria-hidden />
                            Played on
                        </h3>
                        <div
                            className={styles.pills}
                            role="group"
                            aria-label="Played on"
                        >
                            {platforms.map((platform) => {
                                const on = b.playedon.includes(platform);
                                return (
                                    <button
                                        key={platform}
                                        type="button"
                                        aria-pressed={on}
                                        className={`${mastheadStyles.chip} ${on ? mastheadStyles.chipActive : ''}`}
                                        onClick={() => togglePlatform(platform)}
                                    >
                                        {platform}
                                    </button>
                                );
                            })}
                        </div>
                        <p className={styles.hint}>
                            Manually submitted runs are left out: they record no
                            platform.
                        </p>
                    </section>
                )}
                {filterDefs.map((def) => (
                    <section
                        key={def.nameNormalized}
                        className={`${styles.group} ${styles.groupWide}`}
                    >
                        <h3 className={styles.groupLabel}>{def.name}</h3>
                        <div
                            className={styles.pills}
                            role="group"
                            aria-label={def.name}
                        >
                            {def.values.map((bucket) => {
                                const v = bucket[0];
                                const on = (
                                    draft.varFilters[def.nameNormalized] ?? []
                                ).includes(v);
                                return (
                                    <button
                                        key={v}
                                        type="button"
                                        aria-pressed={on}
                                        className={`${mastheadStyles.chip} ${on ? mastheadStyles.chipActive : ''}`}
                                        onClick={() =>
                                            toggleVar(def.nameNormalized, v)
                                        }
                                    >
                                        {v}
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                ))}
            </div>
            <div className={styles.foot}>
                <button
                    type="button"
                    className={`${styles.reset} ${submitting === 'reset' ? styles.footBusy : ''}`}
                    onClick={onReset}
                    // Nothing drafted and nothing applied — Reset would push
                    // the URL it is already on.
                    disabled={isPending || (!dirty && draftCount(draft) === 0)}
                    aria-busy={submitting === 'reset' ? true : undefined}
                >
                    {submitting === 'reset' ? 'Resetting…' : 'Reset filters'}
                    {submitting === 'reset' && (
                        <span aria-hidden className={styles.footSpinner} />
                    )}
                </button>
                <button
                    type="button"
                    className={`${styles.apply} ${submitting === 'apply' ? styles.footBusy : ''}`}
                    onClick={onApply}
                    disabled={!dirty || isPending}
                    aria-busy={submitting === 'apply' ? true : undefined}
                >
                    {submitting === 'apply' ? 'Applying…' : 'Apply'}
                    {submitting === 'apply' && (
                        <span aria-hidden className={styles.footSpinner} />
                    )}
                </button>
            </div>
        </div>
    );
}
