import type { Race } from '~app/(new-layout)/races/races.types';
import Link from '~src/components/link';
import type { GameModerator } from '../../../../../types/board-claims.types';
import type { ResolvedGroup } from '../../../../../types/leaderboards.types';
import { Panel } from '../../../components/panel.component';
import { sortCategoriesForDisplay } from '../category-sort';
import type { ClaimCtaState } from '../claim/claim-cta';
import { BoardNavRegion } from '../filters/board-nav-region';
import gamePageStyles from '../game-page.module.scss';
import { GameHero } from '../header/game-hero';
import { ViewTabs } from '../header/view-tabs';
import type { NotOnSrcBoard } from '../not-on-src';
import { Sidebar } from '../sidebar/sidebar';
import type { StandingCatalog } from '../sidebar/standing-groups';
import { SlicePicker } from '../slice/slice-picker';
import { SubmitDialogProvider } from '../submit-dialog/submit-dialog-context';
import { CategoryCard } from './category-card';
import { CollapsibleSection } from './collapsible-section';
import type { GameOverviewData } from './data';
import { ExportAllButton } from './export-all-button';
import { NotOnSrcSection } from './not-on-src-section';
import styles from './overview.module.scss';

interface Props {
    data: GameOverviewData;
    canManage: boolean;
    canModerate: boolean;
    claim?: ClaimCtaState | null;
    moderators?: GameModerator[];
    showRaces?: boolean;
    /** Game has featured level boards — adds the Levels tab. Not derivable
     * from `data`: the wall's cards are full-game boards only. */
    showLevels?: boolean;
    /** The game holds a Category Extensions board that was merged in. */
    showExtensions?: boolean;
    activeRaces?: Race[];
    /** The page's own query string, so a `?submit=1` deep link opens on arrival. */
    initialSearch: string;
    /** The game's whole category catalog — Your standing groups runs by it. */
    catalog: StandingCatalog;
    readOnly: boolean;
    verificationOn: boolean;
    notOnSrc: NotOnSrcBoard[];
    notOnSrcLabel: string;
}

interface CardSection {
    key: string;
    name: string | null;
    cards: GameOverviewData['cards'];
    /** Group flagged hidden-by-default: its cards start behind a disclosure. */
    collapsed: boolean;
}

// Cards' own order isn't guaranteed to reflect category sortOrder — sort
// explicitly (unset last, playtime tiebreak) rather than trusting API order.
function byCategoryOrder(
    arr: GameOverviewData['cards'],
): GameOverviewData['cards'] {
    return sortCategoriesForDisplay(
        arr.map((card) => ({
            card,
            sortOrder: card.category.sortOrder,
            totalRunTime: card.category.totalRunTime,
        })),
    ).map((x) => x.card);
}

// Group sections in group sortOrder, ungrouped trailing — the same
// ordering vocabulary as the board page's pill band.
function sectionize(
    cards: GameOverviewData['cards'],
    groups: ResolvedGroup[],
): CardSection[] {
    const byGroup = new Map<number, GameOverviewData['cards']>();
    const ungrouped: GameOverviewData['cards'] = [];
    for (const card of cards) {
        const gid = card.category.groupId ?? null;
        if (gid == null) ungrouped.push(card);
        else {
            const arr = byGroup.get(gid) ?? [];
            arr.push(card);
            byGroup.set(gid, arr);
        }
    }
    const sections: CardSection[] = [];
    for (const g of groups) {
        const arr = byGroup.get(g.id);
        if (arr?.length) {
            sections.push({
                key: `g${g.id}`,
                name: g.name,
                cards: byCategoryOrder(arr),
                collapsed: g.hiddenByDefault ?? false,
            });
        }
    }
    if (ungrouped.length > 0) {
        sections.push({
            key: 'ungrouped',
            name: null,
            cards: byCategoryOrder(ungrouped),
            collapsed: false,
        });
    }
    // Single unlabeled section: skip headers entirely — and with no header
    // there's nothing to collapse behind, so it stays open.
    if (sections.length === 1) {
        sections[0].name = null;
        sections[0].collapsed = false;
    }
    return sections;
}

export function GameOverviewPage({
    data,
    canManage,
    canModerate,
    claim,
    moderators,
    showRaces,
    showLevels,
    showExtensions,
    activeRaces,
    initialSearch,
    catalog,
    readOnly,
    verificationOn,
    notOnSrc,
    notOnSrcLabel,
}: Props) {
    const sections = sectionize(data.cards, data.groups);

    return (
        // The hero and every card trigger the dialog. The provider both owns
        // it and lets those triggers open it without a navigation. Categories
        // come off the cards — the overview only ever holds Featured ones,
        // the same set the board's own dialog is given.
        <SubmitDialogProvider
            game={data.game}
            coverUrl={data.gameMeta.coverUrl}
            categories={data.cards.map((c) => c.category)}
            groups={data.groups}
            gameRules={data.gameMeta.gameRules}
            emulatorPolicy={data.gameMeta.emulatorPolicy}
            vodFps={data.gameMeta.vodFps}
            canSubmitForOthers={canManage}
            sessionUsername={data.sessionUsername}
            initialSearch={initialSearch}
            disabled={readOnly}
        >
            <div>
                <GameHero
                    game={data.game}
                    stats={data.quickStats}
                    gameMeta={data.gameMeta}
                    submitOff={readOnly}
                    categorySlug={null}
                    subcategoryKey=""
                    canManage={canManage}
                    canModerate={canModerate}
                    claim={claim}
                    activity={data.activitySparkline}
                    siblingLink={
                        showExtensions
                            ? {
                                  label: 'Category Extensions',
                                  href: `/games/${encodeURIComponent(data.game.name)}/extensions`,
                              }
                            : null
                    }
                />
                <div className={gamePageStyles.grid}>
                    {/* Stands in for the board column's own <div>: the slice
                        picker below pushes URLs, and without a nav provider
                        of its own nothing on this page said so. */}
                    <BoardNavRegion className={gamePageStyles.colMain}>
                        {/* Standings across a single category is just that board,
                        so the tabs only exist once there are two. */}
                        {data.cards.length > 1 || showExtensions ? (
                            <ViewTabs
                                gameSlug={data.game.name}
                                showRaces={showRaces}
                                showLevels={showLevels}
                                showExtensions={showExtensions}
                                action={
                                    <ExportAllButton
                                        gameSlug={data.game.name}
                                    />
                                }
                            />
                        ) : (
                            <div className={styles.viewRow}>
                                <ExportAllButton gameSlug={data.game.name} />
                            </div>
                        )}
                        {/* The subcategory controls sat loose on the hero
                            backdrop: captioned groups wrapping over three
                            lines with nothing holding them, which read as
                            noise rather than as one choice. A surface is all
                            they were missing — no heading over it, since each
                            control already carries its own caption. */}
                        {data.sliceVariables.length > 0 && (
                            <section className={styles.slicePanel}>
                                <SlicePicker
                                    variables={data.sliceVariables}
                                    selection={data.sliceSelection}
                                />
                            </section>
                        )}
                        {data.cards.length === 0 ? (
                            <div className={styles.emptyState}>
                                <p className={styles.emptyTitle}>
                                    No leaderboards configured yet.
                                </p>
                                <p className={styles.emptyBody}>
                                    {canManage || canModerate
                                        ? 'Mark categories as Featured in the console to publish their boards.'
                                        : 'This game has no featured leaderboards yet.'}
                                </p>
                                {(canManage || canModerate) && (
                                    <Link
                                        href={`/games/${encodeURIComponent(data.game.name)}/manage`}
                                        className={gamePageStyles.primaryAction}
                                    >
                                        Open the console
                                    </Link>
                                )}
                            </div>
                        ) : (
                            sections.map((s) => {
                                const grid = (
                                    <div className={styles.cardGrid}>
                                        {s.cards.map((card, i) => (
                                            <CategoryCard
                                                key={card.category.id}
                                                gameSlug={data.game.name}
                                                card={card}
                                                index={i}
                                                submitOff={readOnly}
                                            />
                                        ))}
                                    </div>
                                );
                                if (s.collapsed && s.name) {
                                    return (
                                        <CollapsibleSection
                                            key={s.key}
                                            name={s.name}
                                            count={s.cards.length}
                                        >
                                            {grid}
                                        </CollapsibleSection>
                                    );
                                }
                                return (
                                    <section
                                        key={s.key}
                                        className={styles.section}
                                    >
                                        {/* An unnamed group still gets its
                                        h2, off-screen, so the card titles
                                        (h3) don't hang straight off the h1. */}
                                        {!s.name && (
                                            <h2 className="visually-hidden">
                                                Categories
                                            </h2>
                                        )}
                                        {s.name && (
                                            <h2 className={styles.sectionHead}>
                                                <span
                                                    className={
                                                        styles.sectionLabel
                                                    }
                                                >
                                                    {s.name}
                                                    {/* Count rides the label —
                                                    stranded at the far end
                                                    of the hairline it read
                                                    as an orphan. */}
                                                    <span
                                                        className={
                                                            styles.sectionCount
                                                        }
                                                    >
                                                        {s.cards.length}
                                                    </span>
                                                </span>
                                            </h2>
                                        )}
                                        {grid}
                                    </section>
                                );
                            })
                        )}
                        {notOnSrc.length > 0 && (
                            <NotOnSrcSection
                                gameSlug={data.game.name}
                                categories={notOnSrc}
                                label={notOnSrcLabel}
                            />
                        )}
                    </BoardNavRegion>
                    <aside className={gamePageStyles.rail}>
                        <Sidebar
                            game={data.game}
                            catalog={catalog}
                            yourRuns={data.yourRuns}
                            verificationHidden={!verificationOn || readOnly}
                            recentPbs={data.recentPbs}
                            pbRanks={data.pbRanks}
                            activeRunners={data.activeRunners}
                            claim={claim}
                            moderators={moderators}
                            activeRaces={activeRaces}
                            series={{
                                display: data.gameMeta.seriesDisplay,
                                games: data.gameMeta.seriesGames,
                            }}
                            about={
                                data.gameMeta.summaryOverride ??
                                data.gameMeta.summary
                            }
                        />
                    </aside>
                </div>
            </div>
        </SubmitDialogProvider>
    );
}
