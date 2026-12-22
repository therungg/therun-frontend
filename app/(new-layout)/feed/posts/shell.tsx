'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { ArrowRepeat, Controller, ThreeDots } from 'react-bootstrap-icons';
import { toast } from 'react-toastify';
import { RunnerAvatar } from '~app/(new-layout)/games/[game]/leaderboard/runner-avatar';
import {
    VerbMenu,
    type VerbMenuItem,
} from '~app/(new-layout)/games/[game]/manage/moderation/shared/verb-menu';
import { useFollow } from '~src/components/follow/use-follow';
import Link from '~src/components/link';
import { buildBoardHref, buildRunHref } from '~src/lib/board-url';
import { userHref } from '~src/lib/user-href';
import type { FeedItem, ReactionKey } from '../../../../types/feed.types';
import { Caption } from './caption';
import { Earlier } from './earlier';
import styles from './posts.module.scss';
import { defaultReaction, Reactions } from './reactions';
import { cleanQuote, type Fact, hash, place, where } from './text';

export type PlayState = {
    playing: boolean;
    muted: boolean;
    onPlay: () => void;
    onHold: () => void;
};

export type PostActions = {
    mine: ReactionKey | null;
    onReact: (key: ReactionKey | null) => void;
    admin: boolean;
    onHide: () => void;
    me: string | null;
    onCaption: (text: string | null) => Promise<string | null>;
    story: boolean;
};

const NO_CAPTION = new Set(['quiz', 'history', 'hot_game']);

export function storyline(item: FeedItem): string | null {
    const context = item.context;
    if (!context || context.kind !== item.kind || context.count < 2)
        return null;
    const { pace, wr } = item.data;
    if (context.kind === 'died')
        return pace !== undefined && wr && pace <= wr
            ? 'On WR pace again this week'
            : 'On pace again this week';
    if (context.kind === 'near_miss') return 'This close again this week';
    if (context.kind === 'pb') return `${place(context.count)} PB this week`;
    return null;
}

export type PostProps = {
    item: FeedItem;
    earlier: FeedItem[];
    play: PlayState;
    actions: PostActions;
};

function ago(iso: string): string {
    const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
    return `${Math.floor(minutes / 1440)}d`;
}

export function coverOf(item: FeedItem): string | null {
    const image = item.game.image;
    return image && image !== 'noimage' ? image : null;
}

export function gameHref(item: FeedItem): string {
    return buildBoardHref(item.game.slug ?? item.game.display);
}

export function postHref(item: FeedItem): string {
    return item.run
        ? buildRunHref(item.game.slug ?? item.game.display, item.run.id)
        : gameHref(item);
}

export function PostShell({
    item,
    actions,
    text,
    quote,
    href = postHref(item),
    facts = [],
    context = true,
    children,
}: {
    item: FeedItem;
    actions: PostActions;
    text?: React.ReactNode;
    quote?: string;
    href?: string;
    facts?: (Fact | null)[];
    context?: boolean;
    children?: React.ReactNode;
}) {
    const router = useRouter();
    const [shareUrl, setShareUrl] = useState<string | null>(null);
    const [menu, setMenu] = useState(false);
    const dots = useRef<HTMLButtonElement>(null);
    const { data, user } = item;
    const cover = coverOf(item);
    const runner = user?.username ?? data.srcPlayer;
    const board = where(item);
    const line = runner
        ? [item.game.display, board].filter(Boolean).join(' · ')
        : board;
    const caption = item.caption ?? null;
    const self =
        Boolean(user && actions.me) &&
        user?.username.toLowerCase() === actions.me?.toLowerCase();
    const own = self && !NO_CAPTION.has(item.kind);
    const said = caption ? null : cleanQuote(quote);
    const talking = Boolean(caption || said);
    const story = context && actions.story ? storyline(item) : null;
    const loggedIn = Boolean(actions.me);
    const runnerFollow = useFollow(
        user && !self ? { kind: 'runner', name: user.username } : null,
        loggedIn,
    );
    const gameFollow = useFollow({ kind: 'game', id: item.game.id }, loggedIn);
    const shown = facts.filter((f): f is Fact => f !== null);

    const open = (e: React.MouseEvent) => {
        if (
            (e.target as HTMLElement).closest(
                'a, button, input, iframe, [data-video]',
            )
        )
            return;
        if (window.getSelection()?.toString()) return;
        if (e.metaKey || e.ctrlKey || e.button === 1) {
            window.open(href, '_blank');
            return;
        }
        router.push(href);
    };

    const share = async () => {
        const url = `${window.location.origin}/feed/${item.id}`;
        try {
            await navigator.clipboard.writeText(url);
            setShareUrl(null);
            toast.success('Link copied.');
        } catch {
            setShareUrl(url);
        }
    };

    const follows: VerbMenuItem[] = [];
    if (loggedIn && user && !self)
        follows.push({
            key: 'runner',
            label: runnerFollow.following ? 'Unfollow runner' : 'Follow runner',
            onSelect: runnerFollow.toggle,
        });
    if (loggedIn)
        follows.push({
            key: 'game',
            label: gameFollow.following ? 'Unfollow game' : 'Follow game',
            onSelect: gameFollow.toggle,
        });
    const groups: VerbMenuItem[][] = [
        follows,
        [{ key: 'copy', label: 'Copy link', onSelect: share }],
        actions.admin
            ? [
                  {
                      key: 'hide',
                      label: 'Hide from the feed',
                      danger: true,
                      onSelect: actions.onHide,
                  },
              ]
            : [],
    ];

    let avatar: React.ReactNode;
    let author: React.ReactNode;
    if (user) {
        avatar = (
            <Link href={userHref(user.username)} tabIndex={-1} aria-hidden>
                <RunnerAvatar name={user.username} picture={user.picture} />
            </Link>
        );
        author = <Link href={userHref(user.username)}>{user.username}</Link>;
    } else if (runner) {
        avatar = <RunnerAvatar name={runner} />;
        author = data.srcPlayerUrl ? (
            <a href={data.srcPlayerUrl} target="_blank" rel="noreferrer">
                {runner}
            </a>
        ) : (
            runner
        );
    } else {
        avatar = (
            <Link
                href={gameHref(item)}
                className={styles.gameAvatar}
                tabIndex={-1}
                aria-hidden
            >
                {cover ? (
                    <img src={cover} alt="" width={42} height={42} />
                ) : (
                    <RunnerAvatar name={item.game.display} />
                )}
            </Link>
        );
        author = <Link href={gameHref(item)}>{item.game.display}</Link>;
    }

    return (
        <article
            className={styles.post}
            onClick={open}
            onAuxClick={(e) => e.button === 1 && open(e)}
        >
            {item.earlier && (
                <Earlier
                    earlier={item.earlier}
                    avatar={avatar}
                    name={author}
                    ago={ago(item.earlier.at)}
                />
            )}
            <div className={styles.row}>
                <div className={styles.avatar}>{avatar}</div>
                <div className={styles.content}>
                    {item.why === 'follows_game' && (
                        <div className={styles.storyline}>
                            <Controller size={12} aria-hidden />
                            You follow {item.game.display}
                        </div>
                    )}
                    {story && (
                        <div className={styles.storyline}>
                            <ArrowRepeat size={12} aria-hidden />
                            {story}
                        </div>
                    )}
                    <div className={styles.meta}>
                        <span className={styles.name}>{author}</span>
                        <Link
                            href={href}
                            className={styles.when}
                            suppressHydrationWarning
                        >
                            {ago(item.at)}
                        </Link>
                        <button
                            ref={dots}
                            type="button"
                            className={`${styles.act} ${styles.more}`}
                            aria-label="More"
                            aria-haspopup="menu"
                            aria-expanded={menu}
                            onClick={() => setMenu((open) => !open)}
                        >
                            <ThreeDots size={16} aria-hidden />
                        </button>
                        <VerbMenu
                            open={menu}
                            anchorRef={dots}
                            onClose={() => setMenu(false)}
                            label="Post"
                            groups={groups}
                            busy={false}
                            themed={false}
                        />
                    </div>
                    {line && (
                        <div className={styles.where} title={line}>
                            {line}
                        </div>
                    )}
                    {said && <p className={styles.quote}>“{said}”</p>}
                    {(caption || own) && (
                        <Caption
                            caption={caption}
                            own={own}
                            admin={actions.admin}
                            onSave={actions.onCaption}
                        />
                    )}
                    {text && !talking && <p className={styles.text}>{text}</p>}
                    {children && <div className={styles.embed}>{children}</div>}
                    {text && talking && <p className={styles.facts}>{text}</p>}
                    {!children &&
                        shown.length > 0 &&
                        (hash(item.id) >>> 8) % 3 === 0 && (
                            <Link href={gameHref(item)} className={styles.card}>
                                {cover ? (
                                    <img
                                        src={cover}
                                        alt=""
                                        width={36}
                                        height={48}
                                    />
                                ) : (
                                    <span className={styles.cardBlank}>
                                        {item.game.display.charAt(0)}
                                    </span>
                                )}
                                {shown.map((f) => (
                                    <span key={f.label} className={styles.stat}>
                                        <b>{f.value}</b>
                                        {f.label}
                                    </span>
                                ))}
                            </Link>
                        )}
                    <div className={styles.actions}>
                        <Reactions
                            counts={item.reactions ?? {}}
                            mine={actions.mine}
                            fallback={defaultReaction(item.kind)}
                            onReact={actions.onReact}
                        />
                    </div>
                    {shareUrl && (
                        <input
                            className={styles.shareInput}
                            value={shareUrl}
                            readOnly
                            autoFocus
                            aria-label="Link"
                            onFocus={(e) => e.currentTarget.select()}
                        />
                    )}
                </div>
            </div>
        </article>
    );
}
