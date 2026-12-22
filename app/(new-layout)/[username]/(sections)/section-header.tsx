import { type CSSProperties, Suspense } from 'react';
import { Bluesky, Twitch, Twitter, Youtube } from 'react-bootstrap-icons';
import { SRC_ARCHIVE_URL } from '~app/(new-layout)/components/open-data-licence';
import { countries } from '~src/common/countries';
import { FollowButton } from '~src/components/follow/follow-button';
import Link from '~src/components/link';
import { NameAsPatreon } from '~src/components/patreon/patreon-name';
import { getTwitchOAuthURL } from '~src/components/twitch/twitch-oauth';
import { CountryFlag } from '~src/components/user/hover-card/country-flag';
import {
    type SocialNetwork,
    socialLinks,
} from '~src/components/user/hover-card/social-links';
import { userHref } from '~src/lib/user-href';
import type { RunnerProfileHead } from '../../../../types/runner-profile.types';
import { RunnerAvatar } from '../../games/[game]/leaderboard/runner-avatar';
import { ChatCommandsLink } from './chat-commands-link';
import { EditProfileLink } from './edit-profile-link';
import { LocalTime } from './local-time';
import { RenameNotice } from './rename-notice';
import styles from './sections.module.scss';

const SOCIAL_ICON: Record<SocialNetwork, typeof Twitch> = {
    twitch: Twitch,
    youtube: Youtube,
    twitter: Twitter,
    bluesky: Bluesky,
};

function countryName(code: string | null): string | null {
    if (!code) return null;
    return (countries() as Record<string, string>)[code] ?? code.toUpperCase();
}

/** Who this runner is, on every section page; the name leads back to the profile. */
export function SectionHeader({ head }: { head: RunnerProfileHead }) {
    const { runner } = head;
    const since = runner.runningSince
        ? new Date(runner.runningSince).getUTCFullYear()
        : null;
    const country = countryName(runner.country);
    const aka =
        runner.aka && runner.aka.toLowerCase() !== runner.name.toLowerCase()
            ? runner.aka
            : null;
    // Every account here signed in with Twitch, so the name is a channel;
    // a guest or a deleted account is the exception, not the rule.
    const links = socialLinks(runner.socials, {
        twitchName: runner.guest || runner.deleted ? null : runner.name,
    });
    const bio = runner.bio?.trim() || null;
    const canEdit = !runner.guest && !runner.deleted;

    return (
        <header className={styles.header}>
            <div className={styles.avatar}>
                <RunnerAvatar
                    name={runner.name}
                    picture={runner.picture}
                    size="md"
                />
            </div>
            <div className={styles.identity}>
                <div className={styles.nameRow}>
                    {/* The name carries the supporter's own colour and bunny
                        here, as it does everywhere else a runner is named.
                        The profile is the one place it was missing: it
                        rendered the plain string, so the one page that is
                        entirely about a person showed no sign they support
                        the site. NameAsPatreon reads the same /api/patreons
                        map the rest of the site uses and honours the hide /
                        showIcon preferences, so a supporter who asked not to
                        be marked still is not. */}
                    <h1 className={styles.name}>
                        {runner.guest ? (
                            runner.name
                        ) : (
                            <Link href={userHref(runner.name)}>
                                <NameAsPatreon name={runner.name} />
                            </Link>
                        )}
                    </h1>
                    {aka ? <span className={styles.aka}>aka {aka}</span> : null}
                </div>
                <ul className={styles.meta}>
                    {runner.pronouns ? <li>{runner.pronouns}</li> : null}
                    {runner.country ? (
                        <li className={styles.country}>
                            <CountryFlag country={runner.country} />
                            {country}
                        </li>
                    ) : null}
                    {runner.timezone ? (
                        <li>
                            <LocalTime timezone={runner.timezone} />
                        </li>
                    ) : null}
                    {since ? <li>Running since {since}</li> : null}
                    {runner.deleted ? <li>Account deleted</li> : null}
                    {runner.guest ? <li>No account on therun</li> : null}
                </ul>
                {runner.guest && runner.fromSrcArchive ? (
                    <p className={styles.srcNote}>
                        These runs come from speedrun.com: fetched through its
                        API or taken from a{' '}
                        <a
                            href={SRC_ARCHIVE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            public archive of speedrun.com data
                        </a>
                        . Each run shows its licence. Is this you?{' '}
                        <a
                            href={
                                getTwitchOAuthURL({
                                    returnTo: '/settings/import',
                                }).href
                            }
                        >
                            Log in
                        </a>{' '}
                        with the Twitch account on your speedrun.com profile to
                        claim them, or{' '}
                        <Link href="/settings/import">
                            upload your speedrun.com export
                        </Link>
                        . You can also{' '}
                        <a
                            href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`}
                        >
                            email us
                        </a>{' '}
                        to have them removed or credited differently. How we
                        handle this is in the{' '}
                        <Link href="/privacy-policy#why">privacy policy</Link>.
                    </p>
                ) : null}
            </div>
            {canEdit ? (
                <div className={styles.headerSide}>
                    <Suspense fallback={null}>
                        <EditProfileLink name={runner.name} />
                    </Suspense>
                    <FollowButton
                        target={{ kind: 'runner', name: runner.name }}
                        className={styles.follow}
                        followingClassName={styles.editProfile}
                    />
                </div>
            ) : null}
            {bio ? <p className={styles.bio}>{bio}</p> : null}
            {canEdit ? (
                <Suspense fallback={null}>
                    <RenameNotice
                        name={runner.name}
                        pending={head.usernameChangePending}
                        from={head.usernameChangeFrom}
                    />
                </Suspense>
            ) : null}
            {links.length > 0 ? (
                <ul className={styles.socials}>
                    {links.map((link) => {
                        const Icon = SOCIAL_ICON[link.network];
                        return (
                            <li key={link.network}>
                                <a
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${runner.name} on ${link.label}`}
                                    style={
                                        {
                                            '--social-color': link.color,
                                        } as CSSProperties
                                    }
                                >
                                    <Icon size={14} aria-hidden />
                                    {link.label}
                                </a>
                            </li>
                        );
                    })}
                    {canEdit ? (
                        <Suspense fallback={null}>
                            <ChatCommandsLink name={runner.name} />
                        </Suspense>
                    ) : null}
                </ul>
            ) : null}
        </header>
    );
}
