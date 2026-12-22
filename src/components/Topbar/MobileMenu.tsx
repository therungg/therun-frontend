'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from '~src/components/link';
import PatreonName from '~src/components/patreon/patreon-name';
import { ThemeMenu } from '~src/components/theme-menu';
import { BunnyIcon } from '~src/icons/bunny-icon';
import { Can } from '~src/rbac/Can.component';
import type {
    FeaturedPatronsResponse,
    PatronPreferences,
} from '../../../types/patreon.types';
import styles from './MobileMenu.module.scss';
import patronCtaStyles from './PatronCta.module.scss';
import type { NavItem } from './topbar-nav-items';
import {
    aboutItems,
    competeItems,
    exploreItems,
    visibleToolsItems,
} from './topbar-nav-items';

const GlobalSearch = dynamic(
    () =>
        import('~src/components/search/global-search.component').then(
            (mod) => mod.GlobalSearch,
        ),
    { ssr: false },
);

function MobilePatronName({
    patron,
    tier,
}: {
    patron: {
        patreonName: string;
        username: string | null;
        preferences: PatronPreferences | null;
    };
    tier: number;
}) {
    const displayName = patron.username ?? patron.patreonName;

    if (patron.preferences) {
        return (
            <span className={patronCtaStyles.mobileName}>
                <PatreonName
                    name={displayName}
                    preferences={patron.preferences}
                    tier={tier}
                    icon={false}
                />
                {patron.preferences.showIcon && <BunnyIcon size={16} />}
            </span>
        );
    }

    return <span className={patronCtaStyles.mobileName}>{displayName}</span>;
}

interface MobileMenuProps {
    username?: string;
    featuredPatrons?: FeaturedPatronsResponse;
}

export function MobileMenu({ username, featuredPatrons }: MobileMenuProps) {
    const [open, setOpen] = useState(false);
    const overlayRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    const close = useCallback(() => setOpen(false), []);

    // Close the menu on navigation. Nav links call `close` directly, but a
    // search-result click inside the menu navigates without any close handler —
    // watching the pathname covers that (and any other) navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // Focus trap
    useEffect(() => {
        if (!open) return;

        const overlay = overlayRef.current;
        if (!overlay) return;

        const focusable = overlay.querySelectorAll<HTMLElement>(
            'a, button, input, [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        const trap = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                close();
                return;
            }
            if (e.key !== 'Tab') return;
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last?.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first?.focus();
            }
        };

        document.addEventListener('keydown', trap);
        first?.focus();

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', trap);
            document.body.style.overflow = '';
        };
    }, [open, close]);

    const isActive = (href: string) =>
        pathname === href || pathname.startsWith(`${href}/`);

    const renderSection = (label: string, items: NavItem[]) => (
        <div className={styles.section} key={label}>
            <div className={styles.sectionLabel}>{label}</div>
            {items.map((item) => (
                <Link
                    key={`${item.href}:${item.label}`}
                    href={item.href}
                    className={`${styles.link} ${isActive(item.href) ? styles.linkActive : ''}`}
                    onClick={close}
                >
                    {item.live && <span className={styles.liveDot} />}
                    {item.label}
                    {item.beta && <sup className={styles.beta}>beta</sup>}
                </Link>
            ))}
        </div>
    );

    // Collect admin items with RBAC — render a single Admin section
    const adminSection = (
        <div className={styles.section}>
            <div className={styles.sectionLabel}>Admin</div>
            <Can I="view-restricted" a="admins">
                <Link href="/data" className={styles.link} onClick={close}>
                    Stats
                </Link>
            </Can>
            <Can I="moderate" a="roles">
                <Link
                    href="/admin/roles"
                    className={styles.link}
                    onClick={close}
                >
                    Roles
                </Link>
                <Link
                    href="/admin/users"
                    className={styles.link}
                    onClick={close}
                >
                    Users
                </Link>
                <Link
                    href="/admin/move-user"
                    className={styles.link}
                    onClick={close}
                >
                    Merge Accounts
                </Link>
            </Can>
            <Can I="moderate" a="admins">
                <Link
                    href="/admin/mod-actions"
                    className={styles.link}
                    onClick={close}
                >
                    Mod actions
                </Link>
                <Link
                    href="/admin/exclusions"
                    className={styles.link}
                    onClick={close}
                >
                    Exclusions
                </Link>
                <Link
                    href="/admin/chat-commands"
                    className={styles.link}
                    onClick={close}
                >
                    Chat commands
                </Link>
                <Link
                    href="/admin/clip-moments"
                    className={styles.link}
                    onClick={close}
                >
                    Clip moments
                </Link>
                <Link
                    href="/admin/duplicate-runs"
                    className={styles.link}
                    onClick={close}
                >
                    Duplicate runs
                </Link>
                <Link
                    href="/admin/src-identity"
                    className={styles.link}
                    onClick={close}
                >
                    SRC identity requests
                </Link>
                <Link
                    href="/admin/board-claims"
                    className={styles.link}
                    onClick={close}
                >
                    Board claims
                </Link>
                <Link
                    href="/admin/archive-pending?status=behind&activeMods=1"
                    className={styles.link}
                    onClick={close}
                >
                    SRC archive outreach
                </Link>
                <Link
                    href="/admin/role-assignments"
                    className={styles.link}
                    onClick={close}
                >
                    Role Assignments
                </Link>
                <Link
                    href="/admin/roles/team"
                    className={styles.link}
                    onClick={close}
                >
                    Role Team
                </Link>
            </Can>
        </div>
    );

    return (
        <>
            <button
                type="button"
                className={styles.hamburger}
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-label={open ? 'Close menu' : 'Open menu'}
            >
                <span
                    className={`${styles.bar} ${open ? styles.barOpen : ''}`}
                />
                <span
                    className={`${styles.bar} ${open ? styles.barOpen : ''}`}
                />
                <span
                    className={`${styles.bar} ${open ? styles.barOpen : ''}`}
                />
            </button>
            <div
                className={`${styles.scrim} ${open ? styles.scrimOpen : ''}`}
                onClick={close}
            />
            <div
                className={`${styles.overlay} ${open ? styles.overlayOpen : ''}`}
                ref={overlayRef}
                role="dialog"
                aria-modal={open}
                aria-label="Navigation menu"
            >
                {/* Close button at top of panel */}
                <div className={styles.header}>
                    <span className={styles.headerTitle}>Menu</span>
                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={close}
                        aria-label="Close menu"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M4 4l12 12M16 4L4 16" />
                        </svg>
                    </button>
                </div>

                <div className={styles.searchWrapper}>
                    <GlobalSearch />
                </div>

                {featuredPatrons &&
                    (featuredPatrons.supporterOfTheDay ||
                        featuredPatrons.latestPatron) && (
                        <Link
                            href="/patron"
                            className={patronCtaStyles.mobileCard}
                            onClick={close}
                        >
                            {(
                                featuredPatrons.supporterOfTheDay ??
                                featuredPatrons.latestPatron
                            )?.picture ? (
                                <Image
                                    src={
                                        (featuredPatrons.supporterOfTheDay ??
                                            featuredPatrons.latestPatron)!
                                            .picture!
                                    }
                                    alt=""
                                    width={28}
                                    height={28}
                                    className={patronCtaStyles.avatar}
                                    unoptimized
                                />
                            ) : (
                                <span className={patronCtaStyles.icon}>
                                    <BunnyIcon size={22} />
                                </span>
                            )}
                            <div className={patronCtaStyles.mobileTextArea}>
                                <span className={patronCtaStyles.label}>
                                    {featuredPatrons.supporterOfTheDay
                                        ? 'Supporter of the day'
                                        : 'Latest supporter'}
                                </span>
                                <MobilePatronName
                                    patron={
                                        (featuredPatrons.supporterOfTheDay ??
                                            featuredPatrons.latestPatron)!
                                    }
                                    tier={
                                        (featuredPatrons.supporterOfTheDay ??
                                            featuredPatrons.latestPatron)!.tier
                                    }
                                />
                            </div>
                            <span className={patronCtaStyles.mobileCtaButton}>
                                Join
                            </span>
                        </Link>
                    )}

                <div className={styles.sections}>
                    {renderSection('Explore', exploreItems)}
                    {renderSection('Compete', competeItems)}
                    {renderSection('Tools', [
                        ...visibleToolsItems(username),
                        ...(username
                            ? [{ href: '/settings', label: 'Settings' }]
                            : []),
                    ])}
                    <Can I="view-restricted" a="admins">
                        {adminSection}
                    </Can>
                    {renderSection('About', aboutItems)}
                </div>

                <div className={styles.footer}>
                    <div className={styles.footerToggle}>
                        <ThemeMenu variant="mobile" />
                    </div>
                </div>
            </div>
        </>
    );
}
