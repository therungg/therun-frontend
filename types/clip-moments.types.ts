export const CLIP_RULES = ['pb', 'gold', 'top_10_segment'] as const;

export type ClipRule = (typeof CLIP_RULES)[number];

export interface ClipMoment {
    id: number;
    eventAt: string;
    username: string;
    twitchLogin: string;
    game: string;
    category: string;
    rule: ClipRule;
    wouldClip: boolean;
    skipReason: string | null;
    splitIndex: number;
    splitName: string | null;
    clipStartSeconds: number | null;
    clipDurationSeconds: number | null;
    data: Record<string, number | string | null>;
    streamed: boolean;
    vodUrl: string | null;
}

export interface ClipMomentsPage {
    items: ClipMoment[];
    nextBefore: number | null;
}
