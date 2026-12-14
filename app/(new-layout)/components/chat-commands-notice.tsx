'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { XLg } from 'react-bootstrap-icons';
import Link from '~src/components/link';
import { BunnyIcon } from '~src/icons/bunny-icon';
import styles from './styles/support-notice.module.scss';

const STORAGE_KEY = 'chat-commands-notice-dismissed';

export function ChatCommandsNotice() {
    const pathname = usePathname();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        try {
            setVisible(!localStorage.getItem(STORAGE_KEY));
        } catch {
            setVisible(true);
        }
    }, []);

    const dismiss = () => {
        setVisible(false);

        try {
            localStorage.setItem(STORAGE_KEY, Date.now().toString());
        } catch {}
    };

    if (!visible || pathname.startsWith('/chat-commands')) {
        return null;
    }

    return (
        <aside className={styles.notice} aria-label="Twitch chat commands">
            <div className={styles.inner}>
                <span className={styles.icon} aria-hidden="true">
                    <BunnyIcon size={26} />
                </span>

                <div className={styles.copy}>
                    <strong className={styles.title}>
                        New feature: Twitch Chat Commands
                    </strong>
                    <p className={styles.description}>
                        Chat commands are now in beta! This Twitch bot gives you
                        a ton of information about your live runs, profile,
                        stats, leaderboards and much more. Supporters can try it
                        out now at{' '}
                        <Link href="/chat-commands">
                            therun.gg/chat-commands
                        </Link>
                        !
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.dismiss}
                    onClick={dismiss}
                    aria-label="Dismiss chat commands notice"
                >
                    <XLg size={14} aria-hidden />
                </button>
            </div>
        </aside>
    );
}
