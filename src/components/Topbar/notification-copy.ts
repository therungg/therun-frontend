import { formatRunTime } from '~app/(new-layout)/feed/format';
import { REJECTION_REASONS } from '~app/(new-layout)/games/[game]/manage/moderation/shared/rejection-reasons';
import {
    buildBoardHref,
    buildManageHref,
    buildManualTimeHref,
    buildRunHref,
    gameSegment,
} from '~src/lib/board-url';
import { playersRangeSentence } from '~src/lib/run-view/roster';
import { formatTimeMs } from '~src/lib/run-view/time-format';
import { runnerProfileHref } from '~src/lib/runner-profile-href';
import type { PlayersRange } from '../../../types/leaderboards.types';
import type { NotificationRow } from '../../../types/moderation.types';

function str(v: unknown): string | null {
    return typeof v === 'string' && v.length > 0 ? v : null;
}

/** Label for a `verdict_applied`/`run_removed` reasonKey, off the same list
 * the moderator picks from — falls back to the raw key for an unrecognised
 * or missing one. */
function rejectionReasonLabel(reasonKey: unknown): string | null {
    const key = str(reasonKey);
    if (!key) return null;
    return (
        REJECTION_REASONS.find((r) => r.key === key)?.label ??
        key.replace(/_/g, ' ')
    );
}

/** The note line, when it adds anything past the reason label — never an
 * empty string, never the same words as the label already showed. */
function noteLine(note: unknown, label: string | null): string | null {
    const text = str(note);
    if (!text) return null;
    if (label && text === label) return null;
    return text;
}

/** Names of a `left` array entry — masked already, render as-is. */
function leftNames(v: unknown): string[] {
    if (!Array.isArray(v)) return [];
    const names: string[] = [];
    for (const entry of v) {
        if (
            entry &&
            typeof entry === 'object' &&
            typeof (entry as Record<string, unknown>).name === 'string'
        ) {
            names.push((entry as Record<string, unknown>).name as string);
        }
    }
    return names;
}

/** "X" / "X and Y" / "X, Y, and Z" — several departures read naturally.
 *
 * The empty fallback is lowercase on purpose: every sentence here puts these
 * names mid-clause ("Zoe took someone off your run"), and a capitalised
 * "A runner" read as a proper name in the middle of one. */
function joinNames(names: string[]): string {
    if (names.length === 0) return 'someone';
    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} and ${names[1]}`;
    return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

/** Reads a `players` payload field defensively — the shared sentence helper
 * (src/lib/run-view/roster.ts) expects a typed shape, and a notification
 * payload is only ever `Record<string, unknown>`. */
function readPlayers(v: unknown): PlayersRange | null {
    if (!v || typeof v !== 'object') return null;
    const { min, max } = v as { min?: unknown; max?: unknown };
    if (typeof min !== 'number') return null;
    if (max != null && typeof max !== 'number') return null;
    return { min, max: max ?? null };
}

/** "Any% run of Celeste" / "run of Celeste" / null when no game name is known. */
function runSubject(
    gameDisplay: string | null,
    categoryDisplay: string | null,
) {
    if (!gameDisplay) return null;
    return categoryDisplay
        ? `${categoryDisplay} run of ${gameDisplay}`
        : `run of ${gameDisplay}`;
}

function feedSubject(p: Record<string, unknown>): string {
    const where =
        [str(p.gameDisplay), str(p.categoryDisplay)]
            .filter(Boolean)
            .join(' ') || 'a game';
    if (typeof p.time === 'number')
        return `${formatRunTime(p.time)} in ${where}`;
    const noun = p.kind === 'race' || p.kind === 'milestone' ? p.kind : 'run';
    return `${noun} in ${where}`;
}

/**
 * Human-readable description of a notification. Every type now carries
 * gameDisplay/categoryDisplay (filled in on read for older rows), but either
 * can be null for a deleted game or category, so every read is typeof-guarded
 * and falls back to the generic copy when a field is missing or mistyped.
 */
export function describe(n: NotificationRow): string {
    const p = (n.payload ?? {}) as Record<string, unknown>;
    const gameDisplay = str(p.gameDisplay);
    const categoryDisplay = str(p.categoryDisplay);

    switch (n.type) {
        // The three manual_time_* types are runs now: a typed-in time is a
        // run like any other, so they read as runs.
        case 'manual_time_created': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `A moderator submitted your ${subject}.`
                : 'A moderator submitted a run for you.';
        }
        case 'manual_time_verdict': {
            const subject = runSubject(gameDisplay, categoryDisplay) ?? 'run';
            if (p.verdict === 'verified') {
                return `Your ${subject} was verified.`;
            }
            if (p.verdict === 'pending') {
                return `Your ${subject} is pending again.`;
            }
            return `Your ${subject} was rejected.`;
        }
        case 'manual_time_deleted': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `A moderator removed your ${subject}.`
                : 'A moderator removed a run submitted for you.';
        }
        case 'verdict_applied': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            if (p.action === 'verify') {
                return subject
                    ? `Your ${subject} was verified.`
                    : 'One of your runs was verified.';
            }
            if (p.action === 'reject') {
                const label = rejectionReasonLabel(p.reasonKey);
                const base = subject
                    ? label
                        ? `Your ${subject} was rejected: ${label}.`
                        : `Your ${subject} was rejected.`
                    : label
                      ? `One of your runs was rejected: ${label}.`
                      : 'One of your runs was rejected.';
                const note = noteLine(p.note, label);
                return note ? `${base}\n${note}` : base;
            }
            if (p.action === 'unreject') {
                return subject
                    ? `Your ${subject} is back in the queue.`
                    : 'One of your runs is back in the queue.';
            }
            if (p.action === 'unverify') {
                return subject
                    ? `Your ${subject} was sent back to pending.`
                    : 'One of your runs was sent back to pending.';
            }
            return 'A moderator updated one of your runs.';
        }
        case 'run_removed': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            const base = subject
                ? `A moderator removed your ${subject} from the board.`
                : 'A moderator removed one of your runs from the board.';
            const note = noteLine(p.note, null);
            return note ? `${base}\n${note}` : base;
        }
        case 'run_restored': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `Your ${subject} is back on the board.`
                : 'One of your runs is back on the board.';
        }
        case 'board_claim_approved':
            return `Your application to moderate ${gameDisplay ?? 'this game'} was approved. Set up your board`;
        case 'board_claim_denied': {
            const reason = str(p.reason);
            return `Your application to moderate ${gameDisplay ?? 'this game'} was declined${reason ? ` (${reason})` : ''}`;
        }
        case 'run_needs_video': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `Your ${subject} needs a video before it goes on the board. Add it on the run page.`
                : 'One of your runs needs a video before it goes on the board. Add it on the run page.';
        }
        case 'run_auto_verified': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `Your ${subject} was verified automatically and is on the board.`
                : 'One of your runs was verified automatically and is on the board.';
        }
        case 'run_time_changed': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            const fromMs = typeof p.fromMs === 'number' ? p.fromMs : null;
            const toMs = typeof p.toMs === 'number' ? p.toMs : null;
            const change =
                fromMs != null && toMs != null
                    ? ` from ${formatTimeMs(fromMs)} to ${formatTimeMs(toMs)}`
                    : '';
            return subject
                ? `A moderator changed your ${subject}${change}.`
                : `A moderator changed one of your runs${change}.`;
        }
        case 'run_moved': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `A moderator moved your ${subject} to another category.`
                : 'A moderator moved one of your runs to another category.';
        }
        case 'run_video_waived': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `A moderator accepted your ${subject} without a video.`
                : 'A moderator accepted one of your runs without a video.';
        }
        case 'pb_awaiting_submission': {
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `Your ${subject} is waiting for you to submit it.`
                : 'One of your runs is waiting for you to submit it.';
        }
        // The four roster notices name the run the way every other notice in
        // this dropdown does — `runSubject`, "Your Any% run of Celeste". Two
        // subject grammars in one list read as two features.
        case 'run_participant_added': {
            // addedByName is already masked (guide §4) — render it as-is,
            // never resolve addedByUserId to a name.
            const addedByName = str(p.addedByName) ?? 'A runner';
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `${addedByName} added you to your ${subject}.`
                : `${addedByName} added you to a run.`;
        }
        case 'run_roster_incomplete': {
            const reason = str(p.reason) ?? 'participants_incomplete';
            const subject = runSubject(gameDisplay, categoryDisplay);
            const left = leftNames(p.left);
            let sentence: string;
            if (reason === 'participants_too_many') {
                // Never the "filled in" line here — nobody is missing.
                sentence = subject
                    ? `Your ${subject} has too many runners and is off the board.`
                    : 'One of your runs has too many runners and is off the board.';
            } else if (left.length > 0) {
                const names = joinNames(left);
                const verb = left.length === 1 ? 'is' : 'are';
                sentence = subject
                    ? `${names} ${verb} no longer on your ${subject}, so it is off the board until the rest are added.`
                    : `${names} ${verb} no longer on one of your runs, so it is off the board until the rest are added.`;
            } else {
                sentence = subject
                    ? `Your ${subject} is off the board until its runners are added.`
                    : 'One of your runs is off the board until its runners are added.';
            }
            const range = playersRangeSentence(readPlayers(p.players));
            return range ? `${sentence} ${range}` : sentence;
        }
        case 'run_participant_left': {
            const left = leftNames(p.left);
            const names = joinNames(left);
            const subject = runSubject(gameDisplay, categoryDisplay);
            const what = subject ? `your ${subject}` : 'one of your runs';
            const removedByName = str(p.removedByName);
            if (removedByName) {
                return `${removedByName} took ${names} off ${what}.`;
            }
            // `left.length <= 1` on purpose: an empty/malformed `left` reads
            // as the singular "someone" fallback (joinNames), and that has to
            // agree with "is", not "are" — subject and verb come from the
            // same count in all three shapes (none, one, several).
            const verb = left.length <= 1 ? 'is' : 'are';
            return `${names} ${verb} no longer on ${what}.`;
        }
        case 'run_participant_removed': {
            const removedByName = str(p.removedByName) ?? 'A moderator';
            const subject = runSubject(gameDisplay, categoryDisplay);
            return subject
                ? `${removedByName} took you off the ${subject}.`
                : `${removedByName} took you off a run.`;
        }
        case 'runs_imported_credit': {
            // { gameId, gameSlug, gameDisplay, jobId, runCount, runIds }.
            // "An import", not "the importer" — this sentence is to the
            // runner it credited, not a description of the tool.
            const count =
                typeof p.runCount === 'number' && p.runCount > 0
                    ? p.runCount
                    : null;
            const runWord = count === 1 ? 'run' : 'runs';
            // Credit is opt-out everywhere else in this feature, and this
            // notice covers many runs at once — so it cannot carry a "Not me"
            // of its own. It has to say where the way out is instead: the
            // link goes to the viewer's own profile, and the control is on
            // each run's page.
            const wayOut =
                count === 1
                    ? ' Open the run to take yourself off it.'
                    : ' Open a run to take yourself off it.';
            if (gameDisplay && count != null) {
                return `An import credited you on ${count} ${gameDisplay} ${runWord}.${wayOut}`;
            }
            if (gameDisplay) {
                return `An import credited you on ${gameDisplay} runs.${wayOut}`;
            }
            if (count != null) {
                return `An import credited you on ${count} ${runWord}.${wayOut}`;
            }
            return `An import credited you on some of your runs.${wayOut}`;
        }
        case 'runs_off_board': {
            const count =
                typeof p.runs === 'number' && p.runs > 0 ? p.runs : null;
            const game = gameDisplay ?? 'a game';
            if (count === null) {
                return `Some of your runs for ${game} came off the board: they're not on the game's official leaderboard.`;
            }
            if (count === 1) {
                return `Your run for ${game} came off the board: it's not on the game's official leaderboard.`;
            }
            return `${count} of your runs for ${game} came off the board: they're not on the game's official leaderboard.`;
        }
        case 'src_runs_claimable': {
            if (p.linked === true) {
                const name = str(p.srcUsername) ?? 'a profile';
                const end = 'Confirm or undo it in import settings.';
                if (p.by === 'moderator') {
                    return `A moderator linked your account to ${name} on speedrun.com. ${end}`;
                }
                if (p.by === 'admin') {
                    return `An admin linked your account to ${name} on speedrun.com. ${end}`;
                }
                return `Your account was linked to ${name} on speedrun.com, matched through the Twitch account on that profile. ${end}`;
            }
            const count =
                typeof p.runs === 'number' && p.runs > 0 ? p.runs : null;
            if (count === 1) {
                return '1 run on speedrun.com looks like yours. Claim it?';
            }
            return count === null
                ? 'Runs on speedrun.com look like yours. Claim them?'
                : `${count} runs on speedrun.com look like yours. Claim them?`;
        }
        case 'src_sync_done': {
            const count = typeof p.runs === 'number' ? p.runs : 0;
            return `Your speedrun.com runs have been synced: ${count} ${count === 1 ? 'run' : 'runs'} synced`;
        }
        case 'src_identity_approved':
            return `${str(p.srcUsername) ?? 'Your account'} on speedrun.com is linked to your account. Syncing your runs now`;
        case 'src_identity_rejected':
            return `We couldn't confirm ${str(p.srcUsername) ?? 'that account'} on speedrun.com is yours.`;
        case 'src_run_sync_hourly': {
            const game = gameDisplay ?? 'your game';
            return p.approved === true
                ? `Hourly sync for ${game} is on.`
                : `Hourly sync for ${game} was declined. It syncs every day.`;
        }
        case 'src_board_restored':
            return `${gameDisplay ?? 'Your game'} was restored to speedrun.com by an admin. Its board now copies speedrun.com.`;
        case 'feed_post':
            return `Your ${feedSubject(p)} is in the feed. Say something about it?`;
        case 'feed_reactions': {
            const people = typeof p.people === 'number' ? p.people : 0;
            if (people < 1) return `People reacted to your ${feedSubject(p)}.`;
            return `${people} ${people === 1 ? 'person' : 'people'} reacted to your ${feedSubject(p)}.`;
        }
        default:
            return 'You have a new notification.';
    }
}

function positiveInt(v: unknown): number | null {
    return typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : null;
}

/**
 * The page a notification is about. A run opens its own page, which anyone
 * can view; an old notice that names only a manual time goes through that
 * time's old page, which redirects to the run it became. A held PB opens its
 * run page. Board claims open the game's console: an approved claimant
 * moderates it now, and a declined one sees the door with the option to
 * apply again. Null when the payload lacks what the target needs.
 *
 * `sessionUsername` is only for `runs_imported_credit`, which covers many
 * runs and has no run of its own to point at — it links to the signed-in
 * viewer's own leaderboards profile (the bell is always the viewer's own),
 * never a name out of the payload.
 */
export function linkFor(
    n: NotificationRow,
    sessionUsername?: string | null,
): string | null {
    const p = (n.payload ?? {}) as Record<string, unknown>;
    const game = str(p.gameSlug);
    const runId = positiveInt(p.runId);
    const manualTimeId = positiveInt(p.manualTimeId);

    switch (n.type) {
        case 'run_needs_video':
        case 'run_video_waived':
        case 'verdict_applied':
        case 'run_removed':
        case 'run_restored':
        case 'run_auto_verified':
        case 'run_time_changed':
        case 'run_moved':
            // Same run link the existing run notifications build — subcategoryKey
            // (`""` on a plain category board) plays no part in it. There is no
            // route for a run by id alone (every run page is scoped under its
            // game's slug) — a payload with a null/absent gameSlug (a deleted
            // game) leaves this row without a link, same as it always has.
            return game && runId != null ? buildRunHref(game, runId) : null;
        case 'run_participant_added':
        case 'run_roster_incomplete':
        case 'run_participant_left':
        case 'run_participant_removed':
            // A notice sent before manual times became runs carries only
            // `manualTimeId`; its old page redirects to the run.
            if (!game) return null;
            if (runId != null) return buildRunHref(game, runId);
            return manualTimeId != null
                ? buildManualTimeHref(game, manualTimeId)
                : null;
        case 'runs_imported_credit': {
            // { gameId, gameSlug, gameDisplay, jobId, runCount, runIds }
            // (runIds is a sample of at most five). Exactly one run credited
            // -> straight to that run; otherwise there is no single run to
            // point at, so this goes to the viewer's own leaderboards
            // profile instead — never a name out of the payload, which this
            // type does not carry one of.
            const count = typeof p.runCount === 'number' ? p.runCount : null;
            const runIds = Array.isArray(p.runIds) ? p.runIds : [];
            const firstRunId = positiveInt(runIds[0]);
            if (count === 1 && game && firstRunId != null) {
                return buildRunHref(game, firstRunId);
            }
            return sessionUsername ? runnerProfileHref(sessionUsername) : null;
        }
        case 'pb_awaiting_submission':
            // The run page, where Submit for verification opens in place.
            if (game && runId != null) return buildRunHref(game, runId);
            return sessionUsername ? runnerProfileHref(sessionUsername) : null;
        case 'manual_time_deleted': {
            // A deleted time has no run to open: link the run when the
            // notice carries one, else the game page.
            if (game && runId != null) return buildRunHref(game, runId);
            const ref = str(p.gameDisplay) ?? game;
            return ref ? `/games/${gameSegment(ref)}` : null;
        }
        case 'manual_time_created':
        case 'manual_time_verdict':
            // New notices carry the run; older ones only the manual-time id,
            // whose old page redirects to the run it became.
            if (!game) return null;
            if (runId != null) return buildRunHref(game, runId);
            return manualTimeId != null
                ? buildManualTimeHref(game, manualTimeId)
                : null;
        case 'board_claim_approved':
        case 'board_claim_denied':
            return game ? buildManageHref(game) : null;
        case 'runs_off_board':
            return sessionUsername ? runnerProfileHref(sessionUsername) : null;
        case 'src_runs_claimable':
        case 'src_sync_done':
        case 'src_identity_approved':
        case 'src_identity_rejected':
            return '/settings/import';
        case 'src_run_sync_hourly':
            return game ? buildManageHref(game) : null;
        case 'src_board_restored':
            return game ? buildBoardHref(game) : null;
        case 'feed_post':
        case 'feed_reactions': {
            const itemId = positiveInt(p.itemId);
            return itemId != null ? `/feed/${itemId}` : null;
        }
        default:
            if (!game) return null;
            if (runId != null) return buildRunHref(game, runId);
            if (manualTimeId != null) {
                return buildManualTimeHref(game, manualTimeId);
            }
            return null;
    }
}
