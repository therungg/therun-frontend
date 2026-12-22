export interface UserPreferences {
    hideStreaks?: boolean;
    /** Absent reads as true. */
    autoSubmitPbs?: boolean;
    openData?: boolean;
    chatTags?: boolean;
    feedNotifications?: boolean;
}

export interface User {
    id: string;
    roles?: Role[];
    moderatedGames?: string[];
    adminedGames?: string[];
    /** Games where the user is game-admin or game-mod (not verifier). */
    boardModGames?: string[];
    sessionError?: string;
    pronouns?: string;
    aka?: string;
    bio?: string;
    country?: string;

    username: string;
    createdAt: string;
    user: string;
    picture: string;
    lastLogin: string;
    login: string;
    banned: false;
    socials: {
        youtube: string;
        twitter: string;
        twitch: string;
        bluesky?: string;
    };
    timezone: string;
    preferences: UserPreferences;
    searchName: string;
}

export type Role =
    | 'admin' // Global admin, can do everything
    | 'role-admin' // Can give people roles like event-admin, but not admin/role-admin
    | 'patreon3'
    | 'moderator'
    | 'story-beta-user'
    | 'chat-commands-beta'
    | 'board-admin'
    | 'board-moderator'
    | 'race-admin'
    | 'event-admin'
    | 'event-creator'
    | 'tournament-creator'
    | 'patreon1'
    | 'patreon2';

export interface Session {
    user: User;
    theme: 'light' | 'dark';
}
