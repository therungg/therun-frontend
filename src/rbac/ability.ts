import {
    AbilityBuilder,
    CreateAbility,
    createMongoAbility,
    ForcedSubject,
    MongoAbility,
} from '@casl/ability';
import { Role, User } from '../../types/session.types';

export const actions = [
    'create',
    'join',
    'edit',
    'delete',
    'ban',
    'style',
    // eslint-disable-next-line sonarjs/no-duplicate-string
    'view-restricted',
    'moderate',
    'reassign',
] as const;
export const subjects = [
    'user',
    'run',
    'race',
    'game',
    'event',
    'leaderboard',
    'moderators',
    'admins',
    'stories',
    'roles',
    'category-settings',
    'reassignment',
] as const;
type AllowedActions = (typeof actions)[number];
type AllowedSubjects = (typeof subjects)[number];
type AppAbilities = [
    AllowedActions,
    (
        | AllowedSubjects
        | ForcedSubject<AllowedSubjects>
        | ForcedSubject<{ [key in AllowedSubjects]?: string }>
    ),
];

export type AppAbility = MongoAbility<AppAbilities>;
export const createAppAbility = createMongoAbility as CreateAbility<AppAbility>;

type DefinePermissions = (
    user: User,
    builder: AbilityBuilder<AppAbility>,
) => void;

const rolePermissions: Record<Role, DefinePermissions> = {
    // Admin can do anything to any entity
    admin(_user, { can }) {
        actions.forEach((action) => {
            subjects.forEach((subject) => {
                can(action, subject);
            });
        });
    },
    patreon1(user, { can }) {
        can('style', 'user');
        can('view-restricted', 'stories');
        can('edit', 'stories', { user: user.username });
    },
    patreon2(user, { can }) {
        can('style', 'user');
        can('view-restricted', 'stories');
        can('edit', 'stories', { user: user.username });
    },
    patreon3(user, { can }) {
        can('style', 'user');
        can('view-restricted', 'stories');
        can('edit', 'stories', { user: user.username });
    },
    // Moderators can ban users, remove runs, and edit runs and leaderboards
    moderator(_user, { can }) {
        can('ban', 'user');
        can('ban', 'run');
        can('edit', 'run');
        can('edit', 'leaderboard');
    },
    'story-beta-user': function (user, { can }) {
        can('view-restricted', 'stories');
        can('edit', 'stories', { user: user.username });
    },
    'chat-commands-beta': function () {},
    'board-admin': function (_user, { can }) {
        can('edit', 'leaderboard');
        can('edit', 'moderators');
        can('edit', 'category-settings');
        can('reassign', 'reassignment');
    },
    'board-moderator': function (_user, { can }) {
        can('edit', 'leaderboard');
        can('edit', 'category-settings');
        can('reassign', 'reassignment');
    },
    'race-admin': function (_user, { can }) {
        can('edit', 'race');
        can('delete', 'race');
        can('moderate', 'race');
    },
    'event-admin': function (_user, { can }) {
        can('create', 'event');
        can('edit', 'event');
        can('delete', 'event');
        can('moderate', 'event');
    },
    'event-creator': function (_user, { can }) {
        can('create', 'event');
    },
    'tournament-creator': function (_user, _builder) {
        // Tournament creation permission is enforced server-side; no CASL ability mapped.
    },
    // role-admins can remove and add roles for other users, but only specific ones.
    'role-admin': function (_user, { can }) {
        can('moderate', 'roles', {
            role: {
                $in: [
                    'event-admin',
                    'race-admin',
                    'event-creator',
                    'tournament-creator',
                ],
            },
        });
    },
};

// These are default permissions, you don't need a role to do this.
const defaultPermissions: DefinePermissions = (user, { can }) => {
    const moderatedGames = user.moderatedGames || [];
    actions.forEach((action) => {
        moderatedGames.forEach((game) => {
            can(action, 'leaderboard', { game });
        });

        // You can manage your own user (e.g. profile)
        can(action, 'user', { user: user.username });

        // You can manage your own runs (e.g. delete, set vod etc.)
        can(action, 'run', { run: user.username });

        // You can manage your own races
        can('edit', 'race', { creator: user.username });
        can('moderate', 'race', { creator: user.username });

        // You can manage your own events
        can('edit', 'event', { createdBy: user.username });
        can('delete', 'event', { createdBy: user.username });

        // Anyone can create a race
        can('create', 'race');

        // Anyone can join a race
        can('join', 'race');
    });

    // Board structure (categories, variables, standards) and reading the
    // admin panes: moderators and admins, not verifiers.
    // Sessions from before boardModGames existed carry only moderatedGames.
    (user.boardModGames ?? user.moderatedGames ?? []).forEach((game) => {
        can('edit', 'category-settings', { game });
    });

    // Per-game admins manage their board's mod team, and its identity — the
    // IGDB entry a game is matched to and the fields that come off it. The
    // backend already grants game-admin `edit-game`; only this side insisted
    // on a site admin, so the person setting a board up could not fix a
    // wrong match and had to ask for one.
    (user.adminedGames || []).forEach((game) => {
        can('edit', 'moderators', { game });
        can('edit', 'game', { game });
    });
};

export function defineAbilityFor(user?: User): AppAbility {
    const builder = new AbilityBuilder(createAppAbility);

    if (!user || !user.username) return builder.build();

    const userRoles = user.roles || [];

    userRoles?.forEach((role) => {
        if (!rolePermissions[role]) return;

        rolePermissions[role](user, builder);
    });

    defaultPermissions(user, builder);

    return builder.build();
}
