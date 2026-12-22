export type FeedItemKind =
    | 'pb'
    | 'src_run'
    | 'session'
    | 'died'
    | 'near_miss'
    | 'wr'
    | 'quick'
    | 'passed'
    | 'first_finish'
    | 'big_cut'
    | 'old_pb'
    | 'milestone'
    | 'grind'
    | 'race'
    | 'on_this_day'
    | 'history'
    | 'quiz'
    | 'hot_game'
    | 'revived';

export type ReactionKey = 'gg' | 'fire' | 'rip' | 'lol' | 'respect';

export type ReactionCounts = Partial<Record<ReactionKey, number>>;

export type FeedRaceFinisher = {
    username: string;
    picture: string | null;
    time: number;
};

export type FeedItemData = {
    time?: number;
    gameTime?: boolean;
    previousPb?: number | null;
    previousPbAt?: string | null;
    rank?: number | null;
    boardSize?: number | null;
    rankEstimate?: boolean;
    verifiedOnSrc?: boolean;
    pbs?: number;
    golds?: number;
    playtime?: number;
    runs?: number;
    bestTime?: number | null;
    srcPlayer?: string;
    srcPlayerUrl?: string;
    vodUrl?: string;
    wr?: number;
    pace?: number;
    diedAt?: number;
    splitName?: string;
    splitCount?: number;
    deltas?: (number | null)[];
    quote?: string;
    previousHolder?: string;
    stoodDays?: number;
    margin?: number;
    passedRunner?: string;
    attempts?: number;
    hours?: number;
    milestone?: { type: 'attempts' | 'hours'; value: number };
    pb?: number | null;
    race?: {
        id: string;
        name: string | null;
        finishers: number;
        entrants: number;
        podium: FeedRaceFinisher[];
    };
    year?: number;
    records?: { at: string; time: number; holder: string }[];
    quiz?: { options: number[]; answer: number };
    runners?: number;
    usualRunners?: number;
    quietDays?: number;
};

export type FeedItemRow = {
    id: number;
    kind: FeedItemKind;
    at: string;
    reactions: ReactionCounts;
    data: FeedItemData;
    user: { username: string; picture: string | null } | null;
    game: {
        id: number;
        slug: string | null;
        display: string;
        image: string | null;
        art?: string | null;
    };
    category: {
        id: number;
        display: string;
        isLevel: boolean;
        variant?: string | null;
    } | null;
    subcategoryKey: string;
    run: { id: number; vodUrl: string | null } | null;
    caption?: string | null;
    context?: FeedContext | null;
    earlier?: FeedEarlier | null;
    why?: FeedWhy;
};

export type FeedWhy = 'own' | 'follows_runner' | 'follows_game' | 'runs';

export type FeedContext = {
    kind: 'died' | 'near_miss' | 'pb' | 'wr';
    count: number;
};

export type FeedEarlier = {
    id: number;
    kind: 'died' | 'near_miss';
    at: string;
    data: FeedItemData;
};

export type FeedItem = FeedItemRow & { thumbnail: string | null };

export type FeedHeadRow = { id: number; at: string };

export type WrPaceItem = {
    username: string;
    picture: string | null;
    game: {
        id: number;
        slug: string | null;
        display: string;
        image: string | null;
        art?: string | null;
    };
    category: { id: number; display: string };
    currentTime: number;
    currentSplitIndex: number;
    splitCount: number;
    currentSplitName: string;
    wr: number;
    wrHolder: string | null;
    deltaToWr: number | null;
    pace?: number;
    streamUrl: string | null;
};
