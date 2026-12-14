import { Role } from './session.types';

export const COMMANDS = [
    'pb',
    'sob',
    'bpt',
    'timesaves',
    'pace',
    'split',
    'segment',
    'golds',
    'last',
    'session',
    'attempts',
    'resets',
    'wr',
    'top',
    'rank',
    'gap',
    'race',
    'vod',
    'stats',
    'splits',
    'board',
    'therun',
    'commands',
] as const;

export type CommandName = (typeof COMMANDS)[number];

export const ALIASES: Record<string, CommandName> = {
    best: 'pb',
    personalbest: 'pb',
    sumofbest: 'sob',
    bestpossible: 'bpt',
    timesave: 'timesaves',
    live: 'pace',
    current: 'pace',
    seg: 'segment',
    gold: 'golds',
    lastrun: 'last',
    today: 'session',
    reset: 'resets',
    record: 'wr',
    worldrecord: 'wr',
    place: 'rank',
    video: 'vod',
    leaderboard: 'board',
    lb: 'board',
    profile: 'therun',
    cmds: 'commands',
};

export interface ChatCommandsSettings {
    enabled: boolean;
    disabledCommands: CommandName[];
    off: { reason: string; at: string } | null;
}

export type SaveResult =
    | { ok: true; settings: ChatCommandsSettings }
    | {
          ok: false;
          code: 'needs_permission' | 'no_twitch_account' | 'twitch_error';
      };

export const canUseChatCommands = (roles?: Role[]) =>
    !!roles?.some((role) =>
        [
            'admin',
            'chat-commands-beta',
            'patreon1',
            'patreon2',
            'patreon3',
        ].includes(role),
    );

export interface ChatCommandUse {
    id: number;
    createdAt: string;
    channel: string;
    command: string;
    argument: string | null;
    replied: boolean;
    reply: string | null;
    error: string | null;
    chatterLogin: string;
    tagged: string | null;
}

export interface ChatCommandUsesPage {
    items: ChatCommandUse[];
    nextBefore: number | null;
}

export interface ChatCommandBlock {
    chatterTwitchId: string;
    chatterLogin: string;
    channel: string;
    createdAt: string;
}

export interface ChatCommandsOverview {
    enabledChannels: number;
    enabledUsernames: string[];
    uses24h: number;
    failed24h: number;
    channels: { username: string; uses24h: number; failed24h: number }[];
    blocks: ChatCommandBlock[];
}
