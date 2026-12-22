import type { FeedItem } from '../../../types/feed.types';
import { videoOf } from './posts/hero';

export type Size = 'small' | 'medium' | 'large';

export type Entry = {
    item: FeedItem;
    earlier: FeedItem[];
    size: Size;
    roundup?: boolean;
};

const VIDEO_KINDS = new Set([
    'wr',
    'quick',
    'src_run',
    'revived',
    'on_this_day',
    'near_miss',
]);
const MEDIUM_KINDS = new Set(['race', 'history', 'quiz', 'died']);

export function bigMilestone(item: FeedItem): boolean {
    const milestone = item.data.milestone;
    if (!milestone) return false;
    return milestone.type === 'hours'
        ? milestone.value >= 500
        : milestone.value >= 5000;
}

export function bigWr(item: FeedItem): boolean {
    return (
        (item.data.stoodDays ?? 0) >= 365 || (item.data.boardSize ?? 0) >= 100
    );
}

export function pbDays(item: FeedItem): number | null {
    const at = item.data.previousPbAt;
    if (!at) return null;
    return Math.floor(
        (new Date(item.at).getTime() - new Date(at).getTime()) / 86_400_000,
    );
}

export function bigPb(item: FeedItem): boolean {
    const { time, previousPb, rank, boardSize } = item.data;
    if (time === undefined) return false;
    if (previousPb && previousPb - time >= previousPb * 0.03) return true;
    if ((pbDays(item) ?? 0) >= 90) return true;
    return Boolean(rank && rank <= 3 && (boardSize ?? 0) >= 10);
}

export function showsArt(item: FeedItem): boolean {
    if (!item.game.art) return false;
    if (VIDEO_KINDS.has(item.kind) && videoOf(item)) return false;
    return (
        (item.kind === 'wr' && bigWr(item)) ||
        (item.kind === 'pb' && bigPb(item)) ||
        item.kind === 'revived' ||
        item.kind === 'hot_game' ||
        (item.kind === 'milestone' && bigMilestone(item))
    );
}

export function sizeOf(item: FeedItem): Size {
    if (VIDEO_KINDS.has(item.kind) && videoOf(item)) return 'large';
    if (showsArt(item)) return 'large';
    if (MEDIUM_KINDS.has(item.kind)) return 'medium';
    return 'small';
}

function runner(item: FeedItem): string {
    return (item.user?.username ?? item.data.srcPlayer ?? '').toLowerCase();
}

function sameStory(a: FeedItem, b: FeedItem): boolean {
    return (
        a.kind === b.kind &&
        runner(a) !== '' &&
        runner(a) === runner(b) &&
        a.category?.id === b.category?.id &&
        a.subcategoryKey === b.subcategoryKey
    );
}

function dull(item: FeedItem, manyClips: boolean): boolean {
    const { time, previousPb, wr, rank, quote } = item.data;
    if (item.kind !== 'pb' && item.kind !== 'src_run') return false;
    if (time === undefined || item.caption) return false;
    if (Object.values(item.reactions ?? {}).some((n) => n > 0)) return false;
    if (item.kind === 'src_run')
        return (
            sizeOf(item) === 'small' ||
            time < 10000 ||
            (manyClips && rank !== 1 && !quote)
        );
    if (sizeOf(item) !== 'small') return false;
    if ((pbDays(item) ?? 0) >= 60) return false;
    if (wr && time - wr <= wr * 0.02) return false;
    return !(previousPb && previousPb - time >= previousPb * 0.05);
}

function roundups(pool: Entry[]) {
    const clips = pool.filter((entry) => entry.item.kind === 'src_run');
    const manyClips = clips.length > pool.length / 3;
    const all = pool.filter(
        (entry) => entry.earlier.length === 0 && dull(entry.item, manyClips),
    );
    for (const items of [
        all.filter((entry) => entry.item.why).map((entry) => entry.item),
        all.filter((entry) => !entry.item.why).map((entry) => entry.item),
    ]) {
        if (items.length < 3) continue;
        const groups = Math.ceil(items.length / 5);
        for (let g = 0; g < groups; g++) {
            const [item, ...earlier] = items.slice(
                Math.round((g * items.length) / groups),
                Math.round(((g + 1) * items.length) / groups),
            );
            const ids = new Set(earlier.map((other) => other.id));
            const at = pool.findIndex((entry) => entry.item.id === item.id);
            pool[at] = { item, earlier, size: 'medium', roundup: true };
            for (let i = pool.length - 1; i >= 0; i--)
                if (ids.has(pool[i].item.id)) pool.splice(i, 1);
        }
    }
}

function visual(entry: Entry): boolean {
    if (entry.roundup) return false;
    const item = entry.item;
    if (sizeOf(item) === 'large') return true;
    return (
        item.kind === 'died' &&
        Boolean(item.data.deltas) &&
        item.data.splitCount !== undefined
    );
}

function repeatsRunner(item: FeedItem, before: Entry[]): boolean {
    const name = runner(item);
    return (
        name !== '' &&
        before
            .slice(-5)
            .some((entry) => !entry.roundup && runner(entry.item) === name)
    );
}

function clash(entry: Entry, before: Entry[]): number {
    const last = before[before.length - 1];
    if (!last) return 0;
    let score = 0;
    if (entry.roundup) {
        if (before.slice(-5).some((b) => b.roundup)) score += 1000;
    } else {
        if (!last.roundup && last.item.kind === entry.item.kind) score += 2;
        if (
            before
                .slice(-4)
                .some(
                    (b) => !b.roundup && b.item.game.id === entry.item.game.id,
                )
        )
            score += 3;
        if (repeatsRunner(entry.item, before)) score += 4;
    }
    const prev = before[before.length - 2];
    if (prev && prev.size === entry.size && last.size === entry.size)
        score += 3;
    return score;
}

function oneGame(item: FeedItem, before: Entry[]): boolean {
    const last = before.slice(-3);
    return (
        last.length === 3 &&
        last.every(
            (entry) => !entry.roundup && entry.item.game.id === item.game.id,
        )
    );
}

export function arrange(
    page: FeedItem[],
    before: Entry[],
    last: boolean,
    fill?: FeedItem[],
): { entries: Entry[]; rest: FeedItem[] } {
    const pool: Entry[] = [];
    for (const item of page) {
        const story = pool.find((entry) => sameStory(entry.item, item));
        if (story) story.earlier.push(item);
        else pool.push({ item, earlier: [], size: sizeOf(item) });
    }
    roundups(pool);

    const taken = new Set(page.map((item) => item.id));
    const spare = (fill ?? []).filter((item) => !taken.has(item.id));
    const placed = before.slice(-5);
    const entries: Entry[] = [];
    while (pool.length > 0) {
        const at = before.length + entries.length;
        const prev = placed[placed.length - 1];
        const needVisual =
            at === 0 || (at < 10 && prev !== undefined && !visual(prev));
        const score = (entry: Entry) => {
            let total = clash(entry, placed);
            if (entry.roundup && at === 0) total += 1000;
            if (needVisual && !visual(entry)) total += at === 0 ? 100 : 30;
            if (entry.roundup || !fill) return total;
            if (repeatsRunner(entry.item, placed)) total += 100;
            if (!prev?.roundup && prev?.item.game.id === entry.item.game.id)
                total += 50;
            return total;
        };
        const far = (entry: Entry) =>
            Boolean(fill) || (needVisual && at > 0 && visual(entry));
        let best = 0;
        let bestScore = score(pool[0]);
        for (let i = 1; i < pool.length && bestScore > 0; i++) {
            if (i >= 12 && bestScore < 1000 && !far(pool[i])) continue;
            const next = score(pool[i]);
            if (next < bestScore) {
                best = i;
                bestScore = next;
            }
        }
        if (bestScore > 0 && pool.length < 8 && !last) break;
        if (bestScore >= 1000) {
            if (!last) break;
            const [group] = pool.splice(best, 1);
            for (const item of [group.item, ...group.earlier])
                pool.push({ item, earlier: [], size: sizeOf(item) });
            continue;
        }
        const chosen = pool[best].item;
        if (
            spare.length > 0 &&
            !pool[best].roundup &&
            (repeatsRunner(chosen, placed) || oneGame(chosen, placed))
        ) {
            const i = Math.max(
                0,
                spare.findIndex(
                    (item) =>
                        !repeatsRunner(item, placed) &&
                        item.game.id !== prev?.item.game.id,
                ),
            );
            const [item] = spare.splice(i, 1);
            const entry = { item, earlier: [], size: sizeOf(item) };
            entries.push(entry);
            placed.push(entry);
            continue;
        }
        const [entry] = pool.splice(best, 1);
        entries.push(entry);
        placed.push(entry);
    }
    const rest = pool.flatMap((entry) => [entry.item, ...entry.earlier]);
    return { entries, rest };
}
