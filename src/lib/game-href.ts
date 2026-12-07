import { safeEncodeURI } from '~src/utils/uri';

export function gameHref(game: string, category?: string): string {
    const base = `/games/${safeEncodeURI(game)}`;
    if (!category) return base;
    return `${base}?board=${encodeURIComponent(category)}`;
}
