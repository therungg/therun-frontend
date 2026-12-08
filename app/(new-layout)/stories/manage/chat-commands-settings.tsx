'use client';

import moment from 'moment';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Form } from 'react-bootstrap';
import { InlineError } from '~app/(new-layout)/games/[game]/manage/shared/form-kit';
import { saveChatCommands } from '~src/actions/chat-commands.action';
import { getTwitchOAuthURL } from '~src/components/twitch/twitch-oauth';
import {
    ChatCommandsSettings,
    COMMANDS,
    CommandName,
} from '../../../../types/chat-commands.types';
import styles from './manage-stories.module.scss';

const ERRORS = {
    needs_permission: "Twitch didn't grant the permission.",
    no_twitch_account: 'We could not find your Twitch account.',
    twitch_error: 'Twitch did not answer. Try again in a bit.',
};

const OFF_REASONS: Record<string, string> = {
    authorization_revoked: 'the permission was removed on Twitch',
    user_removed: 'the Twitch account no longer exists',
    notification_failures_exceeded: 'we stopped answering Twitch for too long',
    version_removed: 'Twitch retired this version',
};

export const ChatCommands = ({
    settings,
}: {
    settings: ChatCommandsSettings;
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [current, setCurrent] = useState(settings);
    const [error, setError] = useState('');
    const resumed = useRef(false);

    const save = async (
        enabled: boolean,
        disabledCommands: CommandName[],
        redirect: boolean,
    ) => {
        const previous = current;
        setCurrent({ ...current, enabled, disabledCommands });
        setError('');
        const result = await saveChatCommands({ enabled, disabledCommands });
        if (result.ok) {
            setCurrent(result.settings);
            return;
        }
        setCurrent(previous);
        if (result.code === 'needs_permission' && redirect) {
            window.location.href = getTwitchOAuthURL({
                returnTo: '/settings/story-mode?chat=on',
                extraScope: 'channel:bot',
            }).href;
            return;
        }
        setError(ERRORS[result.code]);
    };

    useEffect(() => {
        if (resumed.current || searchParams.get('chat') !== 'on') return;
        resumed.current = true;
        const strip = () => router.replace(pathname, { scroll: false });
        if (current.enabled) {
            strip();
            return;
        }
        save(true, current.disabledCommands, false).then(strip);
    }, [searchParams, router, pathname, current, save]);

    const toggleCommand = (name: CommandName, on: boolean) => {
        const disabled = on
            ? current.disabledCommands.filter((c) => c !== name)
            : [...current.disabledCommands, name];
        save(true, disabled, true);
    };

    return (
        <div className={styles.formSection}>
            <h3 className={styles.sectionTitle}>Chat commands</h3>
            {current.off && !current.enabled && (
                <p className={styles.storyCategoryDesc}>
                    Twitch stopped it on{' '}
                    {moment(current.off.at).format('D MMM YYYY')}:{' '}
                    {OFF_REASONS[current.off.reason] ?? current.off.reason}.
                </p>
            )}
            <div className={styles.toggleGroup}>
                <div className={styles.toggleRow}>
                    <label
                        className={styles.toggleLabel}
                        htmlFor="chatCommands"
                    >
                        Let your chat ask the bot things like !pb, !rank and
                        !wr.
                    </label>
                    <Form.Check
                        type="switch"
                        id="chatCommands"
                        checked={current.enabled}
                        onChange={(e) =>
                            save(
                                e.target.checked,
                                current.disabledCommands,
                                true,
                            )
                        }
                    />
                </div>
            </div>
            {error && <InlineError>{error}</InlineError>}
            {current.enabled && (
                <div className={`${styles.fieldGroup} mt-3`}>
                    {COMMANDS.map((name) => (
                        <Form.Check
                            inline
                            type="checkbox"
                            key={name}
                            id={`chatCommand-${name}`}
                            label={`!${name}`}
                            checked={!current.disabledCommands.includes(name)}
                            onChange={(e) =>
                                toggleCommand(name, e.target.checked)
                            }
                        />
                    ))}
                    <p className={styles.fieldHint}>
                        Switch off any your other bot already answers.
                    </p>
                </div>
            )}
        </div>
    );
};
