import { describe, expect, it } from 'vitest';
import { LiveRun } from '~app/(new-layout)/live/live.types';
import {
    getRecommendedStream,
    liveRunArrayToMap,
} from '~app/(new-layout)/live/utilities';

const makeRun = (user: string, importance: number) =>
    ({ user, importance }) as LiveRun;

describe('liveRunArrayToMap', () => {
    it('keys a run whose username starts with a digit by the exact username', () => {
        const run = makeRun('1abc', 1);
        const map = liveRunArrayToMap([run]);

        // The detail panel looks runs up by the raw username, so the key must match it.
        expect(map['1abc']).toBe(run);
    });

    it('selects the digit-leading run in the detail panel lookup', () => {
        const run = makeRun('1abc', 1);
        const map = liveRunArrayToMap([run]);

        // Mirrors live.tsx: the viewed stream is resolved, then read from the map.
        const viewing = getRecommendedStream(map, '1abc');
        expect(map[viewing]).toBe(run);
    });

    it('keeps importance order for the fallback when a username is purely numeric', () => {
        const low = makeRun('123', 1);
        const high = makeRun('abc', 5);
        const map = liveRunArrayToMap([low, high]);

        // Integer-like keys enumerate first, so the fallback must not rely on key order.
        expect(getRecommendedStream(map)).toBe('abc');
    });
});
