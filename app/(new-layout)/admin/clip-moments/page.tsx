import { getSession } from '~src/actions/session.action';
import Link from '~src/components/link';
import {
    type ClipMomentsFilter,
    getClipMoments,
} from '~src/lib/admin-clip-moments';
import { formatDuration } from '~src/lib/duration';
import { confirmPermission } from '~src/rbac/confirm-permission';
import {
    CLIP_RULES,
    type ClipMoment,
} from '../../../../types/clip-moments.types';
import styles from '../admin.module.scss';
import local from './clip-moments.module.scss';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const RULE_LABELS = {
    pb: 'PB',
    gold: 'Gold',
    top_10_segment: 'Top 10 segment',
};

const SKIP_REASONS: Record<string, string> = {
    too_few_attempts: 'too few attempts on this split',
    save_too_small: 'saved under 0.5s',
    save_ratio_too_small: 'saved under 1% of the old gold',
    save_too_big: 'saved over 25%, looks like a mis-split',
    not_better_than_earlier_gold: 'an earlier run already had a better gold',
    not_better_than_earlier_pb: 'an earlier run already beat this PB by more',
    no_previous_gold: 'no previous gold',
    not_a_pb: 'not a PB',
    no_previous_pb: 'first finished run',
    no_delta: 'no PB to compare with',
    rule_not_enabled: 'rule is off',
};

function first(v: string | string[] | undefined) {
    return Array.isArray(v) ? v[0] : v;
}

function linkTo(filter: ClipMomentsFilter) {
    const query = new URLSearchParams();
    if (filter.runner) query.set('runner', filter.runner);
    if (filter.rule) query.set('rule', filter.rule);
    if (filter.streamed) query.set('streamed', 'true');
    if (filter.skipped) query.set('skipped', 'true');
    if (filter.before) query.set('before', String(filter.before));
    return `/admin/clip-moments?${query}`;
}

function time(value: number | string | null | undefined) {
    if (typeof value !== 'number') return '?';
    return formatDuration(Math.round(value));
}

function seconds(ms: number) {
    return `${(ms / 1000).toFixed(2)}s`;
}

function describe(moment: ClipMoment) {
    const data = moment.data;

    if (moment.rule === 'gold') {
        const saved = Number(data.previousGold) - Number(data.newGold);
        return `${time(data.newGold)}, was ${time(data.previousGold)} (${seconds(saved)} saved, ${data.finishedSplitAttemptCount} attempts)`;
    }

    if (moment.rule === 'pb') {
        const delta = Number(data.deltaToPersonalBest);
        if (!moment.wouldClip) return `Finished in ${time(data.finalTime)}`;
        return `${time(data.finalTime)}, was ${time(data.personalBest)} (${seconds(-delta)} faster)`;
    }

    return `${time(data.achievedTime)}, top 10 is under ${time(data.targetTime)}`;
}

export default async function ClipMomentsAdminPage(props: {
    searchParams: SearchParams;
}) {
    const user = await getSession();
    confirmPermission(user, 'moderate', 'admins');

    const params = await props.searchParams;
    const before = Number(first(params.before));
    const filter: ClipMomentsFilter = {
        runner: first(params.runner),
        rule: first(params.rule),
        streamed: first(params.streamed) === 'true',
        skipped: first(params.skipped) === 'true',
        before: before > 0 ? before : undefined,
    };

    const moments = await getClipMoments(user.id, filter);

    return (
        <div className={styles.pageWide}>
            <h1 className={styles.pageTitle}>Clip moments</h1>

            <div className={styles.panel}>
                <div className={styles.panelHeader}>
                    <h4 className={styles.panelTitle}>
                        Moments that would have been clipped
                    </h4>
                </div>
                <form className={local.filters} action="/admin/clip-moments">
                    <div>
                        <label className={styles.formLabel}>Runner</label>
                        <input
                            className={styles.formInput}
                            name="runner"
                            defaultValue={filter.runner}
                        />
                    </div>
                    <div>
                        <label className={styles.formLabel}>Rule</label>
                        <select
                            className={styles.select}
                            name="rule"
                            defaultValue={filter.rule ?? ''}
                        >
                            <option value="">All</option>
                            {CLIP_RULES.map((rule) => (
                                <option key={rule} value={rule}>
                                    {RULE_LABELS[rule]}
                                </option>
                            ))}
                        </select>
                    </div>
                    <label className={local.check}>
                        <input
                            type="checkbox"
                            name="streamed"
                            value="true"
                            defaultChecked={filter.streamed}
                        />
                        Live on Twitch only
                    </label>
                    <label className={local.check}>
                        <input
                            type="checkbox"
                            name="skipped"
                            value="true"
                            defaultChecked={filter.skipped}
                        />
                        Include skipped
                    </label>
                    <button type="submit" className={styles.btnPrimary}>
                        Filter
                    </button>
                </form>
                <div style={{ overflowX: 'auto' }}>
                    <table className={styles.table}>
                        <thead className={styles.tableHeader}>
                            <tr>
                                <th>Time</th>
                                <th>Runner</th>
                                <th>Run</th>
                                <th>Moment</th>
                                <th>Clip</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tableBody}>
                            {moments.items.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        style={{
                                            textAlign: 'center',
                                            padding: '2rem',
                                        }}
                                    >
                                        <span className={styles.noData}>
                                            No moments found.
                                        </span>
                                    </td>
                                </tr>
                            ) : (
                                moments.items.map((moment) => (
                                    <tr key={moment.id}>
                                        <td className={local.nowrap}>
                                            {new Date(
                                                moment.eventAt,
                                            ).toLocaleString()}
                                        </td>
                                        <td>
                                            <Link
                                                href={linkTo({
                                                    ...filter,
                                                    runner: moment.username,
                                                    before: undefined,
                                                })}
                                            >
                                                {moment.username}
                                            </Link>
                                        </td>
                                        <td>
                                            {moment.game}
                                            <div className={local.muted}>
                                                {moment.category}
                                            </div>
                                        </td>
                                        <td>
                                            {RULE_LABELS[moment.rule]}
                                            {moment.splitName &&
                                                ` on ${moment.splitName}`}
                                            <div className={local.muted}>
                                                {describe(moment)}
                                            </div>
                                            {moment.skipReason && (
                                                <div className={local.muted}>
                                                    Skipped:{' '}
                                                    {SKIP_REASONS[
                                                        moment.skipReason
                                                    ] ?? moment.skipReason}
                                                </div>
                                            )}
                                        </td>
                                        <td className={local.nowrap}>
                                            {moment.vodUrl ? (
                                                <a
                                                    href={moment.vodUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    Watch (
                                                    {moment.clipDurationSeconds}
                                                    s)
                                                </a>
                                            ) : (
                                                <span className={local.muted}>
                                                    {moment.streamed
                                                        ? 'No VOD on Twitch'
                                                        : 'Was not live'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {moments.nextBefore !== null && (
                    <div className={local.footer}>
                        <Link
                            href={linkTo({
                                ...filter,
                                before: moments.nextBefore,
                            })}
                        >
                            Older
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
