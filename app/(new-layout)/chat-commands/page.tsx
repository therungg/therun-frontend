import { Suspense } from 'react';
import { getSession } from '~src/actions/session.action';
import Link from '~src/components/link';
import { getChatCommands } from '~src/lib/chat-commands';
import buildMetadata from '~src/utils/metadata';
import { canUseChatCommands } from '../../../types/chat-commands.types';
import about from '../about/about.module.scss';
import styles from './chat-commands.module.scss';
import { CommandList } from './command-list';
import { TurnOnButton } from './turn-on-button';

export const metadata = buildMetadata({
    title: 'Chat commands',
    description: 'What the therun.gg bot answers in Twitch chat.',
});

async function Personal() {
    const session = await getSession();
    if (!session.username || !canUseChatCommands(session.roles)) {
        return (
            <>
                <p className={styles.you}>
                    Chat commands are in beta. You need the beta role or to be a{' '}
                    <Link href="/patron">Patreon supporter</Link> to turn them
                    on for your channel.
                </p>
                <CommandList />
            </>
        );
    }
    const { enabled, disabledCommands } = await getChatCommands(
        session.username,
    );
    return (
        <>
            <p className={styles.you}>
                The bot is {enabled ? 'active' : 'inactive'} in your channel.
                {enabled && (
                    <>
                        {' '}
                        <Link href="/settings/chat-commands">Settings</Link>
                    </>
                )}
            </p>
            {!enabled && <TurnOnButton disabledCommands={disabledCommands} />}
            <CommandList disabled={disabledCommands} />
        </>
    );
}

export default function ChatCommands() {
    return (
        <div className={about.page}>
            <h1 className={about.title}>Chat commands</h1>
            <Suspense fallback={<CommandList />}>
                <Personal />
            </Suspense>
        </div>
    );
}
