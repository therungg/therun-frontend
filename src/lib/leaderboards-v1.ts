'use server';

import { cacheLife, cacheTag } from 'next/cache';
import type {
    BoardFacets,
    LeaderboardExportResponse,
    LeaderboardResponse,
    RunDetail,
    RunnerEntriesResult,
    RunnerGameEntry,
    UserRanking,
    ValidCombinations,
    VariableRow,
    VariablesResponse,
} from '../../types/leaderboards.types';
import { V1FetchError, v1Fetch } from './v1-fetch';

export interface LeaderboardQuery {
    gameSlug: string;
    categorySlug: string;
    timing: 'rt' | 'gt';
    /**
     * Plain-text canonical values keyed by `nameNormalized` for each
     * subcategory variable. Omitted entries fall back to that variable's
     * `defaultValueIndex` bucket on the server.
     */
    subcategoryValues?: Record<string, string>;
    /** When true, returns the combined-across-subcategories view (`?combined=1`). */
    combined?: boolean;
    /** Filter variables, keyed by `nameNormalized` (no `var_` prefix). */
    varFilters?: Record<string, string>;
    verified?: boolean;
    /** Built-in narrowing filters; see docs/plans/2026-08-17-board-filters-design.md. */
    video?: 'required' | 'missing';
    /** 'YYYY-MM-DD' inclusive bounds of the as-of window. */
    from?: string;
    to?: string;
    /** ISO alpha-2. */
    country?: string;
    /** Platform names; several OR together. Sent as `playedon=a,b` — the
     * param is not called `platform` because real boards already carry a
     * subcategory variable of that name. */
    playedon?: string[];
    /** Every run instead of one entry per runner. Sent as `allruns=1`. */
    allruns?: boolean;
    splits?: boolean;
    page?: number;
    pageSize?: number;
    /** Sort the board by run date instead of by time. Default 'time'. */
    sort?: 'time' | 'date';
    /** Sort direction. Default 'asc'. For a date sort, callers pass 'desc'
     * explicitly to get newest-first — the backend's own default direction
     * is 'asc' regardless of sort field. */
    dir?: 'asc' | 'desc';
}

function canonicalSubcategoryFragment(
    values: Record<string, string> | undefined,
    combined: boolean | undefined,
): string {
    if (combined) return 'combined';
    if (!values) return '';
    const keys = Object.keys(values).sort();
    return keys.map((k) => `${k}=${values[k]}`).join('|');
}

function buildLeaderboardQS(q: LeaderboardQuery): string {
    const sp = new URLSearchParams();
    sp.set('timing', q.timing);
    if (q.combined) sp.set('combined', '1');
    if (q.subcategoryValues && !q.combined) {
        for (const [k, v] of Object.entries(q.subcategoryValues)) {
            if (v.length > 0) sp.set(k, v);
        }
    }
    if (q.varFilters) {
        for (const [k, v] of Object.entries(q.varFilters)) {
            if (v.length > 0) sp.set(k, v);
        }
    }
    if (q.verified) sp.set('verified', 'true');
    if (q.video) sp.set('video', q.video);
    if (q.from) sp.set('from', q.from);
    if (q.to) sp.set('to', q.to);
    if (q.country) sp.set('country', q.country);
    if (q.playedon && q.playedon.length > 0) {
        sp.set('playedon', q.playedon.join(','));
    }
    if (q.allruns) sp.set('allruns', '1');
    if (q.splits) sp.set('splits', '1');
    if (q.page) sp.set('page', String(q.page));
    if (q.pageSize) sp.set('pageSize', String(q.pageSize));
    if (q.sort && q.sort !== 'time') sp.set('sort', q.sort);
    if (q.dir && q.dir !== 'asc') sp.set('dir', q.dir);
    return sp.toString();
}

export interface LeaderboardResultOk {
    ok: true;
    result: LeaderboardResponse;
}
export interface LeaderboardResultInvalidCombination {
    ok: false;
    reason: 'invalid_combination';
    validCombinations: string[];
}

export async function getLeaderboard(
    q: LeaderboardQuery,
): Promise<LeaderboardResultOk | LeaderboardResultInvalidCombination> {
    'use cache';
    cacheLife('minutes');
    // Two tags: the exact slice, plus a coarse per-category tag. The slice
    // fragment is URL-derived (defaulted subcategory values omitted), while
    // writers only know a run's stored subcategoryKey (defaults materialized)
    // — so a write can't enumerate every fragment a view may be cached under.
    // Writers bust the coarse tag for read-your-writes across all of a
    // category's views (default selection, partial selections, combined).
    cacheTag(
        `lb:${q.gameSlug}:${q.categorySlug}:${canonicalSubcategoryFragment(q.subcategoryValues, q.combined)}:${q.timing}:${q.verified ? 'v' : 'a'}:${q.sort ?? 'time'}:${q.dir ?? 'asc'}`,
        `lb:${q.gameSlug}:${q.categorySlug}`,
    );

    const game = encodeURIComponent(q.gameSlug);
    const category = encodeURIComponent(q.categorySlug);
    const path = `/v1/leaderboards/${game}/${category}?${buildLeaderboardQS(q)}`;

    try {
        const raw = await v1Fetch<{
            items: LeaderboardResponse['entries'];
            totalItems: number;
            page: number;
            pageSize: number;
            totalPages: number;
            hideRealTime?: boolean;
            hideGameTime?: boolean;
            timing?: LeaderboardResponse['timing'];
            players?: LeaderboardResponse['players'];
            coopBoard?: boolean;
            playersScope?: LeaderboardResponse['playersScope'];
            playersView?: LeaderboardResponse['playersView'];
        }>(path);
        return {
            ok: true,
            result: {
                entries: raw.items ?? [],
                page: raw.page,
                pageSize: raw.pageSize,
                totalItems: raw.totalItems,
                totalPages: raw.totalPages,
                hideRealTime: raw.hideRealTime ?? false,
                hideGameTime: raw.hideGameTime ?? false,
                timing: raw.timing,
                // Left as-is when absent — NOT coerced to false/null. An
                // absent coopBoard has to stay absent so the header's own
                // fallback (leaderboard-table.tsx) can tell "older deploy,
                // no opinion" apart from "this board really doesn't credit
                // teams", which a `?? false` collapses into the same value
                // and makes the fallback unreachable.
                players: raw.players,
                coopBoard: raw.coopBoard,
                playersScope: raw.playersScope,
                playersView: raw.playersView,
            },
        };
    } catch (e) {
        if (e instanceof V1FetchError && e.status === 404) {
            const body = e.body as
                | { error?: string; validCombinations?: string[] }
                | undefined;
            if (
                body &&
                body.error === 'leaderboard does not exist' &&
                Array.isArray(body.validCombinations)
            ) {
                return {
                    ok: false,
                    reason: 'invalid_combination',
                    validCombinations: body.validCombinations,
                };
            }
        }
        throw e;
    }
}

export async function getLeaderboardValueCounts(
    q: LeaderboardQuery,
): Promise<Record<string, Record<string, number>>> {
    'use cache';
    cacheLife('minutes');
    cacheTag(`lb:${q.gameSlug}:${q.categorySlug}`);

    const game = encodeURIComponent(q.gameSlug);
    const category = encodeURIComponent(q.categorySlug);
    const qs = buildLeaderboardQS({
        ...q,
        combined: false,
        page: undefined,
        pageSize: undefined,
    });
    const body = await v1Fetch<{
        result: Record<string, Record<string, number>>;
    }>(`/v1/leaderboards/${game}/${category}/value-counts?${qs}`);
    return body.result;
}

/**
 * "Find me": one request that returns the page containing the runner's row
 * (findRunnerFound: true) or, when the runner isn't visible on this board,
 * the requested page with findRunnerFound: false. Deliberately UNCACHED —
 * the result varies per runner and a find is a one-shot jump, so caching it
 * would only fragment the board cache.
 */
export async function findRunnerOnBoard(
    q: LeaderboardQuery,
    runnerName: string,
): Promise<LeaderboardResponse | null> {
    const game = encodeURIComponent(q.gameSlug);
    const category = encodeURIComponent(q.categorySlug);
    const qs = buildLeaderboardQS(q);
    const path =
        `/v1/leaderboards/${game}/${category}?${qs}` +
        `${qs ? '&' : ''}findRunner=${encodeURIComponent(runnerName)}`;
    try {
        const raw = await v1Fetch<{
            items: LeaderboardResponse['entries'];
            totalItems: number;
            page: number;
            pageSize: number;
            totalPages: number;
            hideRealTime?: boolean;
            hideGameTime?: boolean;
            findRunnerFound?: boolean;
            players?: LeaderboardResponse['players'];
            coopBoard?: boolean;
            playersScope?: LeaderboardResponse['playersScope'];
            playersView?: LeaderboardResponse['playersView'];
        }>(path);
        return {
            entries: raw.items ?? [],
            page: raw.page,
            pageSize: raw.pageSize,
            totalItems: raw.totalItems,
            totalPages: raw.totalPages,
            hideRealTime: raw.hideRealTime ?? false,
            hideGameTime: raw.hideGameTime ?? false,
            findRunnerFound: raw.findRunnerFound ?? false,
            // Same board as the normal page fetch — carry the same fields so
            // a find-me jump can't flip the Runner/Runners header against it.
            players: raw.players,
            coopBoard: raw.coopBoard,
            playersScope: raw.playersScope,
            playersView: raw.playersView,
        };
    } catch {
        return null;
    }
}

/**
 * Full-board export: unpaginated, with the per-run enrichment fields the
 * paginated endpoint omits. Deliberately uncached — an export should reflect
 * the board as it is right now. Rides the `/mod` base-path mapping like
 * getUserRankingsByName (the main gateway is at its 500-resource cap, so
 * the export route only exists via the proxy API).
 */
export async function getLeaderboardExport(
    q: Omit<LeaderboardQuery, 'page' | 'pageSize'>,
): Promise<LeaderboardExportResponse | null> {
    const game = encodeURIComponent(q.gameSlug);
    const category = encodeURIComponent(q.categorySlug);
    const path = `/mod/v1/leaderboards/${game}/${category}/export?${buildLeaderboardQS(q)}`;
    try {
        return await v1Fetch<LeaderboardExportResponse>(path);
    } catch (e) {
        if (e instanceof V1FetchError && e.status === 404) return null;
        throw e;
    }
}

export async function getVariables(
    gameSlug: string,
    categorySlug: string,
): Promise<{
    variables: VariableRow[];
    reservedParams: string[];
    validCombinations: ValidCombinations;
    facets: BoardFacets;
}> {
    'use cache';
    cacheLife('hours');
    cacheTag(`game-vars:${gameSlug}:${categorySlug}`);

    const path = `/v1/leaderboards/${encodeURIComponent(gameSlug)}/${encodeURIComponent(categorySlug)}/variables`;
    // A category the backend cannot resolve means "no subcategories", which
    // is what every caller already falls back to in its own catch. Throwing
    // it instead crossed the `'use cache'` boundary, so Next logged an
    // `⨯ Error: 404 …/variables` for a page that had rendered fine — 100+
    // an hour once the board pages went public (2026-09-18).
    const body = await v1Fetch<VariablesResponse>(path).catch((e) => {
        if (e instanceof V1FetchError && e.status === 404) return null;
        throw e;
    });
    if (!body) {
        return {
            variables: [],
            reservedParams: [],
            validCombinations: { mode: 'open' },
            facets: { countries: [], minDate: null, platforms: [] },
        };
    }
    return {
        variables: body.variables ?? [],
        reservedParams: body.reservedParams ?? [],
        validCombinations: body.validCombinations ?? { mode: 'open' },
        facets: body.facets
            ? // `platforms` is absent on a backend that predates the facet;
              // normalize it here so no consumer has to guess.
              { ...body.facets, platforms: body.facets.platforms ?? [] }
            : { countries: [], minDate: null, platforms: [] },
    };
}

export async function getUserRankings(userId: number): Promise<UserRanking[]> {
    'use cache';
    cacheLife('minutes');
    cacheTag(`user-rankings:id:${userId}`);

    const path = `/v1/leaderboards/user/${userId}/rankings`;
    const body = await v1Fetch<{ result: UserRanking[] }>(path);
    return body.result ?? [];
}

export async function getRunById(runId: number): Promise<RunDetail | null> {
    'use cache';
    cacheLife('minutes');
    cacheTag(`run:${runId}`);

    try {
        const body = await v1Fetch<{ result: RunDetail }>(
            `/v1/leaderboards/runs/${runId}`,
        );
        return body.result;
    } catch (e) {
        if (e instanceof V1FetchError && e.status === 404) return null;
        throw e;
    }
}

export async function getUserRankingsByName(
    username: string,
): Promise<UserRanking[]> {
    'use cache';
    cacheLife('minutes');
    cacheTag(`user-rankings:name:${username.toLowerCase()}`);

    try {
        // Rides the `/mod` base-path mapping: the main gateway is at its
        // 500-resource cap, so this route was never registered there and every
        // profile view 403'd into the catch below — rankings silently absent
        // for everyone. `/mod` is proxy:true and strips the prefix, so the
        // Lambda still sees /v1/leaderboards/...
        const path = `/mod/v1/leaderboards/user/by-name/${encodeURIComponent(username)}/rankings`;
        const body = await v1Fetch<{ result: UserRanking[] }>(path);
        return body.result ?? [];
    } catch (e) {
        if (e instanceof V1FetchError && e.status === 404) return [];
        throw e;
    }
}

/**
 * The run an old manual-time id became. Manual times are runs now; the
 * backend keeps the mapping so old links and ids still land somewhere. A
 * found mapping never changes, so it caches for as long as the cache allows;
 * a miss only briefly. One `cacheLife` call runs per invocation.
 */
export async function getManualTimeById(
    id: number,
): Promise<{ runId: number } | null> {
    'use cache';
    cacheTag(`manual-time:${id}`);

    let runId: number | null = null;
    try {
        const body = await v1Fetch<{ result: { runId: number } }>(
            `/v1/leaderboards/manual-times/${id}`,
        );
        runId = body.result?.runId ?? null;
    } catch (e) {
        if (!(e instanceof V1FetchError && e.status === 404)) throw e;
    }
    if (runId == null) {
        cacheLife('minutes');
        return null;
    }
    cacheLife('max');
    return { runId };
}

/**
 * Every board entry a runner already holds in one game, by account name or by
 * a bare name.
 *
 * `getUserRankingsByName` cannot stand in for this: it has no concept of a
 * runner without an account.
 *
 * Deliberately uncached. This is the guard the submit dialog blocks on, and a
 * cached answer outlives the thing it describes: removing a manual time
 * deletes the row, but a `'use cache'` copy kept serving the deleted entry —
 * so the dialog refused a fresh submission and linked the moderator to a run
 * that no longer exists. Nothing revalidated the tag, and the same staleness
 * hid a time that had just been entered. It is one point lookup per dialog
 * step, so there is nothing to save here.
 *
 * Rides the `/mod` base-path mapping for the same reason
 * `getUserRankingsByName` does: the main gateway is at its resource cap, so
 * the route exists only through the proxy API, which strips the prefix.
 */
export async function getRunnerGameEntries(
    gameId: number,
    ref: { username: string } | { guestName: string },
    cached = false,
): Promise<RunnerEntriesResult> {
    const qs =
        'username' in ref
            ? `username=${encodeURIComponent(ref.username)}`
            : `guestName=${encodeURIComponent(ref.guestName)}`;

    try {
        const body = await v1Fetch<{
            result: { userId: number | null; entries: RunnerGameEntry[] };
        }>(
            `/mod/v1/leaderboards/games/${gameId}/runner-entries?${qs}`,
            undefined,
            cached,
        );
        return {
            status: 'found',
            userId: body.result.userId,
            entries: body.result.entries ?? [],
        };
    } catch (e) {
        if (e instanceof V1FetchError && e.status === 404) {
            return { status: 'no-account' };
        }
        throw e;
    }
}

export async function getCachedRunnerEntriesBatch(
    gameId: number,
    usernames: string[],
): Promise<{ username: string; entries: RunnerGameEntry[] }[]> {
    'use cache';
    cacheLife('minutes');
    const body = await v1Fetch<{
        result: { runners: { username: string; entries: RunnerGameEntry[] }[] };
    }>(
        `/mod/v1/leaderboards/games/${gameId}/runner-entries?usernames=${encodeURIComponent(usernames.join(','))}`,
        undefined,
        true,
    );
    return body.result.runners;
}

export interface RunnerSearchResult {
    accounts: { username: string; picture: string | null }[];
    speedrunCom: { srcUserId: string; name: string }[];
}

export async function searchRunnerAccounts(
    gameId: number,
    q: string,
): Promise<RunnerSearchResult> {
    const body = await v1Fetch<{ result: RunnerSearchResult }>(
        `/mod/v1/leaderboards/games/${gameId}/runner-search?q=${encodeURIComponent(q)}`,
    );
    return body.result;
}
