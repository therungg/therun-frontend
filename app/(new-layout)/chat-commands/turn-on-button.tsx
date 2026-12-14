'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { saveChatCommands } from '~src/actions/chat-commands.action';
import { getTwitchOAuthURL } from '~src/components/twitch/twitch-oauth';
import type { CommandName } from '../../../types/chat-commands.types';
import styles from './chat-commands.module.scss';

export function TurnOnButton({
    disabledCommands,
}: {
    disabledCommands: CommandName[];
}) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const turnOn = async () => {
        setBusy(true);
        setError('');
        const result = await saveChatCommands({
            enabled: true,
            disabledCommands,
        });
        if (result.ok) {
            router.refresh();
            return;
        }
        if (result.code === 'needs_permission') {
            window.location.href = getTwitchOAuthURL({
                returnTo: '/settings/chat-commands?chat=on',
                extraScope: 'channel:bot',
            }).href;
            return;
        }
        setBusy(false);
        setError(
            result.code === 'no_twitch_account'
                ? 'We could not find your Twitch account.'
                : 'Twitch did not answer. Try again in a bit.',
        );
    };

    return (
        <p className={styles.turnOn}>
            <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={turnOn}
                disabled={busy}
            >
                Turn on in your channel
            </button>
            {error && <span>{error}</span>}
        </p>
    );
}
