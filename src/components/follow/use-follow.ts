'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { toast } from 'react-toastify';
import {
    followGame,
    followRunner,
    getMyFollows,
} from '~src/actions/follows.action';

export type FollowTarget =
    | { kind: 'runner'; name: string }
    | { kind: 'game'; id: number };

let follows: Set<string> | null = null;
let asked = false;
const listeners = new Set<() => void>();

function keyOf(target: FollowTarget): string {
    return target.kind === 'runner'
        ? `runner:${target.name.toLowerCase()}`
        : `game:${target.id}`;
}

function emit(next: Set<string>) {
    follows = next;
    for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function load() {
    if (asked) return;
    asked = true;
    getMyFollows()
        .then((found) => {
            if (!found) return;
            emit(
                new Set([
                    ...found.users.map((name) =>
                        keyOf({ kind: 'runner', name }),
                    ),
                    ...found.games.map((id) => keyOf({ kind: 'game', id })),
                ]),
            );
        })
        .catch(() => {
            asked = false;
        });
}

function mark(key: string, on: boolean) {
    const next = new Set(follows);
    if (on) next.add(key);
    else next.delete(key);
    emit(next);
}

async function setFollow(target: FollowTarget, on: boolean) {
    const key = keyOf(target);
    mark(key, on);
    try {
        if (target.kind === 'runner') await followRunner(target.name, on);
        else await followGame(target.id, on);
    } catch {
        mark(key, !on);
        toast.error(on ? "Couldn't follow." : "Couldn't unfollow.");
    }
}

export function useFollow(target: FollowTarget | null, enabled: boolean) {
    const state = useSyncExternalStore(
        subscribe,
        () => follows,
        () => null,
    );

    useEffect(() => {
        if (enabled) load();
    }, [enabled]);

    const following = Boolean(target && state?.has(keyOf(target)));
    return {
        ready: state !== null,
        following,
        toggle: () => {
            if (target) setFollow(target, !following);
        },
    };
}
