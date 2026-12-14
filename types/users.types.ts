import { FrontpageConfig } from './frontpage-config.types';
import { Role } from './session.types';

export interface User {
    id: number;
    username: string;
    createdAt: string | null;
    lastLogin: string | null;
    picture: string | null;
    frontpageConfig: FrontpageConfig | null;
}

export type UserWithRoles = User & { roles: Role[] };
