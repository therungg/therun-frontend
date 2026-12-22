'use server';

import { apiFetch } from '~src/lib/api-client';
import { getSession } from './session.action';

export type MyFollows = { games: number[]; users: string[] };

export async function getMyFollows(): Promise<MyFollows | null> {
    const session = await getSession();
    if (!session?.id) return null;

    const follows = await apiFetch<{
        games: { gameId: number }[];
        users: { username: string }[];
    }>('/follows', { sessionId: session.id });
    return {
        games: follows.games.map((game) => game.gameId),
        users: follows.users.map((user) => user.username),
    };
}

export async function followRunner(
    username: string,
    on: boolean,
): Promise<void> {
    const session = await getSession();
    if (!session?.id) throw new Error('Not logged in');

    await apiFetch(`/follows/users/${encodeURIComponent(username)}`, {
        method: on ? 'PUT' : 'DELETE',
        sessionId: session.id,
    });
}

export async function followGame(id: number, on: boolean): Promise<void> {
    const session = await getSession();
    if (!session?.id) throw new Error('Not logged in');

    await apiFetch(`/follows/games/${id}`, {
        method: on ? 'PUT' : 'DELETE',
        sessionId: session.id,
    });
}
