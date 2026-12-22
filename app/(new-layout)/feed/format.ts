import { formatTimeMs } from '~src/lib/run-view/time-format';

export function formatRunTime(ms: number): string {
    return ms < 1000 ? formatGap(ms) : formatTimeMs(ms);
}

export function formatGap(ms: number): string {
    if (ms < 100) return `${ms / 1000}s`;
    if (ms < 1000) return `${Math.round(ms / 10) / 100}s`;
    if (ms < 60_000) return `${Math.round(ms / 100) / 10}s`;
    return formatTimeMs(ms);
}

export function formatDays(days: number): string {
    if (days < 60) return days === 1 ? '1 day' : `${days} days`;
    if (days < 365) return `${Math.floor(days / 30)} months`;
    if (days < 730) return '1 year';
    return `${Math.floor(days / 365)} years`;
}

export function formatCount(n: number): string {
    return n.toLocaleString('en-US');
}
