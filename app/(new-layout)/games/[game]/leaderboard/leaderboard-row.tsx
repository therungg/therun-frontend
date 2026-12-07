'use client';

import type { ReactNode } from 'react';
import {
    BoxArrowUpRight,
    Clipboard2Data,
    PlayBtn,
} from 'react-bootstrap-icons';
import Link from '~src/components/link';
import { RunHoverCardAnchor } from '~src/components/run/run-hover-card/run-hover-card-anchor';
import { DurationToFormatted } from '~src/components/util/datetime';
import { buildBoardEntryHref } from '~src/lib/board-url';
import { formatBoardDate } from '~src/lib/format-run-date';
import { srcRunUrl } from '~src/lib/src-links';
import type {
    GameTimeLabel,
    LeaderboardEntry,
    MillisecondsMode,
} from '../../../../../types/leaderboards.types';
import { CountryFlag } from './country-flag';
import type { DisplayRank } from './display-rank';
import styles from './leaderboard.module.scss';
import { isRegionColumn, regionFlag } from './region-flag';
import { relativeDate } from './relative-date';
import type { RunStanding } from './run-standing';
import { Runners } from './runners';
import { type BoardSelectionKey, entrySelectionKey } from './selection';
import {
    type TimingKey,
    timingColumnHidden,
    timingColumns,
} from './timing-columns';

// Find-me scrolls to and focuses this id. At most one row ever carries it
// (the current session user's own entry), so a fixed id is safe.
export const YOU_ROW_ID = 'leaderboard-you-row';

interface Props {
    entry: LeaderboardEntry;
    /** Table-derived rank label (handles ties — see display-rank.ts). */
    displayRank: DisplayRank;
    isCurrentUser: boolean;
    canManage: boolean;
    gameSlug: string;
    hideRealTime: boolean;
    hideGameTime: boolean;
    primaryTiming: TimingKey;
    /** Variables opted into a board column; `display` maps stored (normalized)
     * values to their bucket's canonical label, `altKey` is the display name
     * normalized (rawVariables may use either key). */
    valueColumns: {
        key: string;
        altKey: string;
        label: string;
        display: Record<string, string>;
    }[];
    /** Whether THIS row prints its milliseconds. The table decides — under
     * the tie setting the answer differs from row to row. */
    withMillis: boolean;
    /** The board's precision setting, for the surfaces that show a single
     * time and so have no list to find a tie in. */
    millisecondsMode: MillisecondsMode;
    /** Draws the Platform cell; the table decides, off the category's facet. */
    showPlatform?: boolean;
    /** Board's alternate-clock label (igt/lrt) — passed to the run hover
     * card so its secondary-clock row reads correctly. */
    gameTimeLabel?: GameTimeLabel;
    /** category.rtaFallback — an entry with no game time on a GT board is
     * ranked by its real time; the ranked cell shows it with an RTA marker. */
    rtaFallback?: boolean;
    /** Gap to #1 and to the next rank up, for the run hover card. */
    standing?: RunStanding;
    /** Checkbox column — only rendered when `canManage`, for rows with a
     * run (see selection.ts for the key scheme). */
    selected?: boolean;
    /** Shift-click extends a range — the click handler forwards the native event's shiftKey. */
    onToggleSelect?: (key: BoardSelectionKey, shiftKey: boolean) => void;
    /** Opens the moderate modal on this entry. Moderators only. */
    onModerate?: (entry: LeaderboardEntry) => void;
    /** True while this row's own Moderate click is still fetching the game's
     * moderation context — the first click of a session, which has nothing to
     * show until it lands. */
    moderatePending?: boolean;
    /** Opens the moderate modal on the Runner tab for this entry's runner.
     * Moderators only; unused for a row with no linked account. */
    onModerateRunner?: (userId: number, runnerName: string) => void;
    /** Curation-only additions; absent on the public board. See `RowSlots`. */
    slots?: RowSlots;
}

/**
 * Optional per-row content the moderator curation view adds and the public
 * board does not have.
 *
 * These exist so curation can render THIS row rather than a copy of it. The
 * copy drifted — different column order, different milliseconds default,
 * ranks that hid ties — so anything curation needs on top is injected here
 * instead of duplicating the row to add it.
 */
export interface RowSlots {
    /** Beside the runner name: the mark-for-later pin, the "moved here" tag. */
    runnerBadges?: (entry: LeaderboardEntry) => ReactNode;
    /** In the ranked time cell: the below-minimum tag. */
    timeBadges?: (entry: LeaderboardEntry) => ReactNode;
    /** Trailing cell, before the public controls: Remove… / Run…. */
    actions?: (entry: LeaderboardEntry) => ReactNode;
    /** Extra class on the `<tr>` — curation greys a pending-removal row. */
    rowClassName?: (entry: LeaderboardEntry) => string;
}

export function LeaderboardRow({
    entry,
    displayRank,
    isCurrentUser,
    canManage,
    gameSlug,
    hideRealTime,
    hideGameTime,
    primaryTiming,
    valueColumns,
    withMillis,
    millisecondsMode,
    showPlatform = false,
    gameTimeLabel,
    rtaFallback = false,
    standing,
    selected = false,
    onToggleSelect,
    onModerate,
    moderatePending = false,
    onModerateRunner,
    slots,
}: Props) {
    // Anonymized rows arrive already redacted from the backend: placeholder
    // name, `userId`/`picture`/`country` nulled, `isGuest: false`. Always key
    // the treatment off this flag, never off the name string.
    const isAnonymous = entry.anonymized === true;
    const selectionKey = entrySelectionKey(entry);
    // One way into moderation per row: the modal holds every verb.
    const showModerate = canManage && onModerate != null && entry.runId != null;
    // Handed to the run hover card's own Moderate button — same gate as the
    // row's own button, since both open the same modal on the same run.
    const moderateRun = showModerate
        ? { label: 'Moderate', onOpen: () => onModerate?.(entry) }
        : undefined;
    // Handed to the user hover card's Moderate button (Runner tab). An
    // anonymized row has no `userId` and never reaches this — no UserLink,
    // no hover card, no button.
    const moderatableUserId = entry.userId;
    const moderateRunner =
        canManage && onModerateRunner != null && moderatableUserId != null
            ? {
                  label: 'Moderate',
                  onOpen: () =>
                      onModerateRunner(moderatableUserId, entry.runnerName),
              }
            : undefined;

    const detailHref = buildBoardEntryHref(gameSlug, entry);
    const srcCredit =
        entry.srcProvenance === 'export'
            ? 'First posted on speedrun.com'
            : 'From speedrun.com, CC BY-NC 4.0';

    // Podium color follows the tie-resolved rank (display-rank.ts), not the
    // entry's own backend rank — a runner tied for 1st is gold even where the
    // backend numbered it 2, and its label ("=1") and medal now agree.
    const podiumRank = displayRank.rank;
    const podiumClass =
        podiumRank === 1
            ? styles.rank1Row
            : podiumRank === 2
              ? styles.rank2Row
              : podiumRank === 3
                ? styles.rank3Row
                : '';
    const rankClass =
        podiumRank === 1
            ? styles.rank1
            : podiumRank === 2
              ? styles.rank2
              : podiumRank === 3
                ? styles.rank3
                : '';

    // The primary time cell's anchor is a real stretched link (Bootstrap's
    // `.stretched-link`, ::after inset:0 against the row's `position:
    // relative` — see `.row` in leaderboard.module.scss) — the whole row is
    // a genuine <a>, not a synthetic click handler, so status-bar preview,
    // cmd/ctrl-click, middle-click and long-press all work natively. Other
    // interactive cells (runner link, VOD link, kebab) sit above it via
    // z-index — see leaderboard.module.scss. The row is a link for
    // everyone, moderators included: the full mod surface lives on the run
    // detail page it links to, not in a drawer over the board.
    // The board's value columns, reduced to what the runner actually set
    // (same rule as the cells below). The card carries them because the
    // columns themselves drop off on narrow screens.
    const cardValues = valueColumns.flatMap((col) => {
        const value = entry.variables?.[col.key];
        const raw = entry.rawVariables;
        const runnerSetIt =
            raw != null &&
            (raw[col.key] !== undefined || raw[col.altKey] !== undefined);
        return value != null && runnerSetIt
            ? [
                  {
                      label: col.label,
                      value: col.display[value.trim().toLowerCase()] ?? value,
                  },
              ]
            : [];
    });

    // The run's own region ("USA / NTSC"), which an import keeps beside the
    // board's variables. It rides the platform cell as a flag, the way the
    // source shows it — unless the board already has a Region column.
    const rawRegion = entry.rawVariables?.region;
    const platformRegion =
        rawRegion && !valueColumns.some((col) => isRegionColumn(col.key))
            ? regionFlag(rawRegion)
            : null;

    const time = (
        value: number | null,
        dimmed: boolean,
        stretched: boolean,
        rtaTag = false,
        /** The ranking column — the only one curation's badges belong in. */
        ranked = false,
    ) => (
        <RunHoverCardAnchor
            entry={entry}
            gameTimeLabel={gameTimeLabel}
            showMilliseconds={millisecondsMode === 'always'}
            primaryTiming={primaryTiming}
            hideRealTime={hideRealTime}
            hideGameTime={hideGameTime}
            rtaFallback={rtaFallback}
            displayRank={displayRank}
            standing={standing}
            values={cardValues}
            moderate={moderateRun}
        >
            {(handlers) => (
                <td
                    className={dimmed ? styles.timeSecondary : styles.time}
                    ref={handlers.ref as React.Ref<HTMLTableCellElement>}
                    onPointerEnter={handlers.onPointerEnter}
                    onPointerLeave={handlers.onPointerLeave}
                    onFocus={handlers.onFocus}
                    onBlur={handlers.onBlur}
                >
                    {value != null ? (
                        <>
                            {detailHref ? (
                                <Link
                                    href={detailHref}
                                    className={
                                        stretched ? 'stretched-link' : undefined
                                    }
                                >
                                    <DurationToFormatted
                                        duration={value}
                                        withMillis={withMillis}
                                    />
                                </Link>
                            ) : (
                                <DurationToFormatted
                                    duration={value}
                                    withMillis={withMillis}
                                />
                            )}
                            {rtaTag && (
                                <span
                                    className={styles.rtaTag}
                                    title="No game time, ranked by real time"
                                >
                                    RTA
                                </span>
                            )}
                            {/* Once per row: on the cell the row link sits on. */}
                            {stretched &&
                                !showPlatform &&
                                entry.emulator === true && (
                                    <span
                                        className={styles.rtaTag}
                                        title="Played on an emulator"
                                    >
                                        Emu
                                    </span>
                                )}
                        </>
                    ) : (
                        '—'
                    )}
                    {ranked && slots?.timeBadges?.(entry)}
                </td>
            )}
        </RunHoverCardAnchor>
    );

    // Same primary-first order as the header (leaderboard-table.tsx), so
    // cells always line up under the column that claims them.
    const { primary, secondary } = timingColumns(primaryTiming);
    // RTA fallback: a GT-board entry with no game time is ranked by its real
    // time — surface that time in the ranked column (tagged), instead of a
    // dash above slower-but-ranked-lower rows.
    const isRtaFallbackEntry =
        rtaFallback &&
        primaryTiming === 'gt' &&
        entry.gameTime == null &&
        entry.realTime != null;
    const timingValue = (key: TimingKey) =>
        key === 'rt' ? entry.realTime : entry.gameTime;
    const timingHidden = (key: TimingKey) =>
        timingColumnHidden(key, { hideRealTime, hideGameTime });
    // The stretch normally lands on the primary (ranked) time cell; if a
    // category's configured to hide that column, fall back to the
    // secondary one so the row link never silently disappears.
    const primaryVisible = !timingHidden(primary.key);
    const secondaryVisible = !timingHidden(secondary.key);

    return (
        <tr
            id={isCurrentUser ? YOU_ROW_ID : undefined}
            // -1: focusable programmatically (Find me scrolls here and
            // focuses it) without joining the natural tab order.
            tabIndex={isCurrentUser ? -1 : undefined}
            className={`${styles.row} ${podiumClass} ${isCurrentUser ? styles.youRow : ''} ${selected ? styles.rowSelected : ''} ${isAnonymous ? styles.anonRow : ''} ${slots?.rowClassName?.(entry) ?? ''}`}
        >
            {canManage && (
                <td className={styles.checkCell}>
                    {selectionKey != null && (
                        <input
                            type="checkbox"
                            className={styles.checkbox}
                            checked={selected}
                            aria-label={`Select ${entry.runnerName}'s run`}
                            onClick={(e) => {
                                // No preventDefault: it would revert the
                                // native toggle after React committed
                                // `checked`, desyncing the DOM so the
                                // checkmark appears one click late on the
                                // previous row clicked. The native toggle
                                // always matches what toggleSelect decides
                                // for the clicked row (shift-ranges included),
                                // so letting it through keeps DOM and state
                                // in agreement.
                                onToggleSelect?.(selectionKey, e.shiftKey);
                            }}
                            onChange={() => {
                                /* handled in onClick above */
                            }}
                        />
                    )}
                </td>
            )}
            <td className={`${styles.rank} ${rankClass}`}>
                {/* Flex row so the tie "=" mark sits vertically centered on
                    the medal ball and the balls line up in one right-aligned
                    column whether or not a row carries the mark. */}
                <span className={styles.rankInner}>
                    {displayRank.tied && (
                        <>
                            <span className="visually-hidden">
                                Tied for rank{' '}
                            </span>
                            <span className={styles.tieMark} aria-hidden="true">
                                =
                            </span>
                        </>
                    )}
                    {/* Podium ranks get a solid medal badge — a fixed left
                        anchor that reads at a glance, where a tinted numeral
                        didn't. */}
                    {podiumRank <= 3 ? (
                        <span className={`${styles.medal} ${rankClass}`}>
                            {displayRank.label.replace(/^=/, '')}
                        </span>
                    ) : (
                        displayRank.label.replace(/^=/, '')
                    )}
                </span>
            </td>
            <td className={styles.runner}>
                <span className={styles.runnerCell}>
                    {/* Who this row credits. A run with no roster is solo and
                        renders exactly what it always did; a run that credits
                        several people names them all, instead of putting the
                        filer's name on every one of their team's rows. */}
                    <Runners
                        entry={entry}
                        gameSlug={gameSlug}
                        timeMs={timingValue(primary.key) ?? undefined}
                        moderate={moderateRunner}
                    />
                    {/* No rank-1 chip: the gold spine and gold rank numeral
                        already mark the row, and any label here overclaims —
                        we only know the board's best submitted time. */}
                    {slots?.runnerBadges?.(entry)}
                </span>
                {/* The owner's way into their own run — reduced self-service
                    (report, correct, hide/restore, appeal) — now lives on the
                    run detail page itself (run-view/run-actions.tsx), which
                    the row's time already links to. No separate row control
                    is needed for it any more. */}
                <span className={styles.reveal}>
                    {showModerate && (
                        <button
                            type="button"
                            className={styles.moderateBtn}
                            aria-label={`Moderate ${entry.runnerName}'s run`}
                            onClick={() => onModerate(entry)}
                            disabled={moderatePending}
                            aria-busy={moderatePending || undefined}
                        >
                            {moderatePending ? 'Loading…' : 'Moderate'}
                        </button>
                    )}
                </span>
            </td>
            {primaryVisible &&
                time(
                    isRtaFallbackEntry
                        ? entry.realTime
                        : timingValue(primary.key),
                    false,
                    true,
                    isRtaFallbackEntry,
                    true,
                )}
            {secondaryVisible &&
                time(
                    // The fallback entry's real time already occupies the
                    // ranked cell — repeating it under "Real time" would read
                    // as two distinct clocks agreeing by coincidence.
                    isRtaFallbackEntry ? null : timingValue(secondary.key),
                    true,
                    !primaryVisible,
                )}
            {valueColumns.map((col) => {
                const value = entry.variables?.[col.key];
                // Only show a value the runner actually submitted. A defaulted
                // subcategory appears in `variables` but not in `rawVariables`
                // (which holds the pre-default submission, keyed by either the
                // variable's key or its display name) — those cells stay
                // blank rather than claiming the runner said the default.
                const raw = entry.rawVariables;
                const runnerSetIt =
                    raw != null &&
                    (raw[col.key] !== undefined ||
                        raw[col.altKey] !== undefined);
                if (value == null || !runnerSetIt) {
                    return (
                        <td key={col.key} className={styles.value}>
                            —
                        </td>
                    );
                }
                // Stored values are normalized; show the bucket's canonical
                // label when we know it.
                const label = col.display[value.trim().toLowerCase()] ?? value;
                const flag = isRegionColumn(col.key) ? regionFlag(label) : null;
                return (
                    <td key={col.key} className={styles.value}>
                        {flag ? (
                            <span className={styles.regionValue}>
                                <CountryFlag
                                    country={flag.code}
                                    name={flag.name}
                                />
                                {label}
                            </span>
                        ) : (
                            label
                        )}
                    </td>
                );
            })}
            {showPlatform && (
                <td className={styles.platform}>
                    {/* A run that never recorded a platform has none to
                        report. */}
                    {entry.platform ? (
                        <span className={styles.regionValue}>
                            {platformRegion && (
                                <CountryFlag
                                    country={platformRegion.code}
                                    name={platformRegion.name}
                                />
                            )}
                            {entry.platform}
                        </span>
                    ) : entry.emulator !== true ? (
                        '—'
                    ) : null}
                    {entry.emulator === true && (
                        <span
                            className={styles.rtaTag}
                            title="Played on an emulator"
                        >
                            Emu
                        </span>
                    )}
                </td>
            )}
            {/* Age, not a calendar date: "9 months ago" is what this column
                is actually read for, and `14 Aug 2025` made every reader do
                the subtraction. A run a year or more old turns absolute
                ("Mar 2024") — past that, relative rows stop being tellable
                apart. The exact date keeps its place, in the title. Sorting
                is untouched: it runs on the value, not the label. */}
            <td
                className={`${styles.meta} ${styles.when}`}
                title={
                    entry.runDate ? formatBoardDate(entry.runDate) : undefined
                }
            >
                {entry.runDate ? relativeDate(entry.runDate) : '—'}
            </td>
            <td className={styles.trailing}>
                {slots?.actions?.(entry)}
                {/* Attribution: speedrun.com's data is CC BY-NC, so an
                    imported row credits the source with a link back. */}
                {entry.srcRunId && (
                    <a
                        href={srcRunUrl(entry.srcRunId)}
                        target="_blank"
                        rel="noreferrer"
                        className={`${styles.iconLink} ${styles.srcLink}`}
                        aria-label={srcCredit}
                        title={srcCredit}
                    >
                        <BoxArrowUpRight size={14} />
                    </a>
                )}
                {/* A run can carry more than one video; show a link per
                    video (vodUrl is the first of vodUrls). One video renders
                    exactly as before. */}
                {(entry.vodUrls?.length
                    ? entry.vodUrls
                    : entry.vodUrl
                      ? [entry.vodUrl]
                      : []
                ).map((url, i, all) => (
                    <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className={
                            i > 0
                                ? `${styles.iconLink} ${styles.extraVod}`
                                : styles.iconLink
                        }
                        aria-label={
                            all.length > 1
                                ? `Watch VOD ${i + 1} of ${all.length}`
                                : 'Watch VOD'
                        }
                        title={
                            all.length > 1
                                ? `Watch VOD ${i + 1} of ${all.length}`
                                : 'Watch VOD'
                        }
                    >
                        <PlayBtn size={14} />
                    </a>
                ))}
                {entry.splitsHref && (
                    <Link
                        href={entry.splitsHref}
                        className={styles.iconLink}
                        aria-label="Splits"
                        title="Splits"
                    >
                        <Clipboard2Data size={14} />
                    </Link>
                )}
            </td>
        </tr>
    );
}
