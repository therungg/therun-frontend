import { Suspense } from 'react';
import { getSession } from '~src/actions/session.action';
import { getChatCommands } from '~src/lib/chat-commands';
import { getUserPreferences } from '~src/lib/user-preferences';
import buildMetadata from '~src/utils/metadata';
import { canUseChatCommands } from '../../../../types/chat-commands.types';
import styles from '../settings.module.scss';
import { ChatCommands } from './chat-commands-settings';

export default async function ChatCommandsSettingsPage() {
    const session = await getSession();
    if (!session.id || !session.username) return null;
    if (!session.user) return null;
    const settings = await getChatCommands(session.username);
    const prefs = await getUserPreferences(session.user);

    return (
        <div className={styles.pane}>
            <header className={styles.paneHeader}>
                <h1 className={styles.paneTitle}>Chat commands</h1>
            </header>
            <Suspense>
                <ChatCommands
                    settings={settings}
                    allowed={canUseChatCommands(session.roles)}
                    chatTags={prefs.chatTags ?? true}
                />
            </Suspense>
        </div>
    );
}

export const metadata = buildMetadata({
    title: 'Chat commands',
    description: 'Let your Twitch chat ask the bot for your stats.',
    index: false,
    follow: false,
});
