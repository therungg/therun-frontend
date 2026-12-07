import { splitLevelBoards } from '~src/lib/levels/display';
import type {
    ResolvedCategory,
    ResolvedGroup,
} from '../../../../types/leaderboards.types';

export type NotOnSrcBoard = Pick<ResolvedCategory, 'id' | 'name' | 'display'>;

const fold = (display: string) => display.toLowerCase().replace(/\s+/g, '');

export function notOnSrcCategories(
    categories: ResolvedCategory[],
    groups: ResolvedGroup[],
    wholeGame: ResolvedCategory[] = categories,
): ResolvedCategory[] {
    const { fullGame } = splitLevelBoards(categories, groups);
    const featured = new Set(
        wholeGame
            .filter((c) => c.isMain && !c.archived)
            .map((c) => fold(c.display)),
    );
    return fullGame
        .filter(
            (c) =>
                !c.archived &&
                !c.isMain &&
                c.onSrc === false &&
                (c.uniqueRunners ?? 0) >= 2 &&
                !featured.has(fold(c.display)),
        )
        .sort((a, b) => (b.uniqueRunners ?? 0) - (a.uniqueRunners ?? 0));
}
