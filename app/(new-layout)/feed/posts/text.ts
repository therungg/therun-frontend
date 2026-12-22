import type { FeedItemRow } from '../../../../types/feed.types';

export function hash(id: number): number {
    return Math.imul(id, 2654435761) >>> 0;
}

export function pick<T>(id: number, options: T[]): T {
    return options[hash(id) % options.length];
}

export function category(item: FeedItemRow): string {
    const name = item.category?.display ?? '';
    const variant = item.category?.variant;
    if (name && name.length <= 24) return name;
    if (variant && variant.length <= 32) return variant;
    return 'this board';
}

export type Fact = { value: string; label: string };

export function rankFact(item: FeedItemRow): Fact | null {
    const { rank, boardSize, rankEstimate } = item.data;
    if (!rank || !boardSize || (rankEstimate && rank === 1)) return null;
    return {
        value: place(rank),
        label: `of ${boardSize.toLocaleString('en-US')}${rankEstimate ? ', estimated' : ''}`,
    };
}

export function hoursFact(n: number): Fact {
    if (n < 1) return { value: String(Math.round(n * 60)), label: 'minutes' };
    const rounded = n < 10 ? Math.round(n * 10) / 10 : Math.round(n);
    return { value: String(rounded), label: 'hours' };
}

export function attemptsFact(n: number): Fact {
    return { value: n.toLocaleString('en-US'), label: 'attempts' };
}

export function cleanQuote(quote?: string): string | null {
    const text = quote?.replace(/\s*[([][^)\]]*$/, '').trim();
    return text || null;
}

export function where(item: FeedItemRow): string {
    const display = item.category?.display;
    const variant = item.category?.variant;
    if (display && variant && display.length > 24)
        return variant.split(', ').reverse().join(', ');
    return [display, variant].filter(Boolean).join(' · ');
}

export function place(n: number): string {
    const rest = n % 100;
    if (rest >= 11 && rest <= 13) return `${n}th`;
    return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

export function count(n: number, word: string): string {
    return `${n.toLocaleString('en-US')} ${n === 1 ? word : `${word}s`}`;
}

export function hours(n: number): string {
    if (n < 1) return count(Math.round(n * 60), 'minute');
    const rounded = n < 10 ? Math.round(n * 10) / 10 : Math.round(n);
    return `${rounded} hours`;
}

export function monthYear(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });
}

export function runnerOf(item: FeedItemRow): string | null {
    return item.user?.username ?? item.data.srcPlayer ?? null;
}
