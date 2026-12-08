export const COMMANDS = [
    'pb',
    'rank',
    'gap',
    'sob',
    'attempts',
    'session',
    'pace',
    'split',
    'wr',
    'top',
    'board',
    'therun',
    'splits',
    'race',
    'commands',
] as const;

export type CommandName = (typeof COMMANDS)[number];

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
