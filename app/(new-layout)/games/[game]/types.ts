import type { GameMetadata } from '~src/lib/game-mgmt';
import type {
    BoardFacets,
    LeaderboardEntry,
    LeaderboardResponse,
    QuickStats,
    RecentPb,
    ResolvedCategory,
    ResolvedGame,
    ResolvedGroup,
    RunParticipant,
    UserRanking,
    ValidCombinations,
    VariableRow,
} from '../../../../types/leaderboards.types';
import type { SrcMode } from '../../../../types/src-board-sync.types';
import type {
    BoardSort,
    BoardSortDir,
    BoardTiming,
} from './filters/board-sort';
import type { BuiltinFilterState } from './filters/builtin-params';
import type { NotOnSrcBoard } from './not-on-src';
import type { ActiveRunner } from './sidebar/active-runners';
import type { PbRankMap } from './sidebar/pb-ranks';

export interface GamePageSearchParams {
    /**
     * The board being viewed. `category` used to hold this, but it is also
     * what a subcategory variable named "Category" normalizes to, so the two
     * fought over one key — see the legacy redirect in page.tsx.
     */
    board?: string;
    /** A subcategory/filter value now, not the board selector. */
    category?: string;
    combined?: string;
    verified?: string;
    video?: string;
    from?: string;
    to?: string;
    country?: string;
    page?: string;
    pageSize?: string;
    /** 'moderation' -> the board's public Moderation tab (see leaderboard/moderation/). */
    view?: string;
    /** Board order: run date instead of time rank. The `#` column keeps
     * showing each run's real time rank regardless — see board-sort.ts. */
    sort?: string;
    dir?: string;
    /** Which clock ranks the board ('rt' | 'gt'), overriding the category's
     * configured primaryTiming. Set by clicking the other time column. */
    timing?: string;
    [key: string]: string | undefined;
}

/**
 * The signed-in runner's position on the board currently open, with the two
 * comparisons that decide whether the next attempt is worth starting.
 *
 * Only the open board has these: `UserRanking` carries a rank but no
 * neighbour times, so producing them for every board the runner appears on
 * would cost a pair of board reads per board.
 */
export interface YourStanding {
    /** The board these gaps belong to — always the selected category. */
    categoryId: number;
    ascending: boolean;
    /** Rank as the board itself reports it, under the filters in the URL. */
    rank: number;
    totalRunners: number;
    /**
     * The runner one place ahead, and how much time separates them. Null
     * when the runner holds rank 1, or when that neighbour fell outside the
     * page the "find me" read returned (the row above rank N sits on the
     * previous page when N is a page's first row).
     */
    nextUp: {
        runnerName: string;
        /** Everyone that row credits, when it credits a team. The line names
         * the whole team rather than whoever filed it. Absent on a solo row. */
        participants?: RunParticipant[] | null;
        gap: number;
    } | null;
    /** Distance to rank 1. Null when the runner holds it. */
    wrGap: number | null;
}

export interface GamePageData {
    game: ResolvedGame & { srcMode: SrcMode; verificationOn: boolean };
    selectedCategory: ResolvedCategory;
    /** The level group owning `selectedCategory`, when it's a level board —
     *  derived once here so header/board-masthead.tsx and game-page.tsx
     *  don't each re-derive the same `groups.find(...)` lookup. Null when
     *  the selected board isn't a level board. */
    activeLevel: ResolvedGroup | null;
    categories: ResolvedCategory[];
    notOnSrc: NotOnSrcBoard[];
    groups: ResolvedGroup[];
    /** The game holds a Category Extensions board that was merged in. */
    showExtensions?: boolean;
    /** The board on this page is one of the extensions' rather than the game's own. */
    onExtensions?: boolean;
    /**
     * The first card on the Category Extensions wall, and the first on the
     * Levels wall — the boards those two tabs open from a board page, which
     * is already a board view and has nothing to gain from a wall of cards.
     * Null when the game has no boards in that set, in which case the tab
     * isn't drawn either.
     */
    firstExtensionBoard?: string | null;
    firstLevelBoard?: string | null;
    variables: VariableRow[];
    reservedParams: string[];
    validCombinations: ValidCombinations;
    leaderboard: LeaderboardResponse;
    invalidCombination: { validCombinations: string[] } | null;
    quickStats: QuickStats;
    /** IGDB + moderator game metadata from pageData; EMPTY_GAME_METADATA when the fetch fails. */
    gameMeta: GameMetadata;
    recentPbs: RecentPb[];
    /** Board rank per recent PB, keyed by run id — see loadPbRanks. */
    pbRanks: PbRankMap;
    /**
     * The signed-in runner's own standing on this game — best entry per
     * board only (see `getUserRankingsByName`). Empty for signed-out
     * visitors and for signed-in runners with no PBs on this game.
     */
    yourRuns: UserRanking[];
    sessionUsername: string | null;
    /** Gaps for the open board — null when signed out or off the board. */
    yourStanding: YourStanding | null;
    /**
     * Who has set the most PBs on this game in the last 30 days, derived from
     * the same `recentPbs` feed — see deriveActiveRunners for what the count
     * does and does not measure.
     */
    activeRunners: ActiveRunner[];
    /**
     * Runner counts per subcategory value, keyed
     * `nameNormalized -> canonicalValue -> count`. Each number is the size of
     * the board you'd land on by picking that value while every *other*
     * subcategory stays where it is — the same "what am I about to open"
     * promise the category chips' counts make.
     *
     * Empty when the fan-out would be too wide to be worth it (see
     * MAX_VALUE_COUNT_PROBES in data.ts); consumers must render the value
     * with no count rather than a zero.
     */
    subcategoryValueCounts: Record<string, Record<string, number>>;
    /**
     * Board population per category, keyed by category slug — the same measure
     * `subcategoryValueCounts` uses, so a category's number is the total its
     * own subcategory values partition. Deliberately NOT the category stats
     * row's `uniqueRunners`, which counts everyone with a finished run whether
     * or not it made a board. Empty above MAX_CATEGORY_COUNT_PROBES; a chip
     * with no entry renders with no count.
     */
    categoryBoardCounts: Record<string, number>;
    facets: BoardFacets;
    activeFilters: {
        subcategoryValues: Record<string, string>;
        varFilters: Record<string, string>;
        combined: boolean;
        verified: boolean;
        builtins: BuiltinFilterState;
        sort: BoardSort;
        dir: BoardSortDir;
        /** The clock actually used to rank this render — the category's
         * primaryTiming unless ?timing= overrode it. */
        timing: BoardTiming;
        page: number;
        pageSize: number;
    };
}
