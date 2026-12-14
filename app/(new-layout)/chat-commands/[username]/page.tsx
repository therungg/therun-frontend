import { Metadata } from 'next';
import { Suspense } from 'react';
import Link from '~src/components/link';
import { getChatCommands } from '~src/lib/chat-commands';
import { userHref } from '~src/lib/user-href';
import buildMetadata from '~src/utils/metadata';
import about from '../../about/about.module.scss';
import styles from '../chat-commands.module.scss';
import { CommandList } from '../command-list';

interface PageProps {
    params: Promise<{ username: string }>;
}

async function Channel({ params }: PageProps) {
    const { username } = await params;
    const name = decodeURIComponent(username);
    const { enabled, disabledCommands } = await getChatCommands(name);
    return (
        <>
            <p className={styles.you}>
                The bot is {enabled ? 'active' : 'inactive'} in{' '}
                <Link href={userHref(name)}>{name}</Link>
                &apos;s channel.
            </p>
            <CommandList
                disabled={enabled ? disabledCommands : []}
                offNote="off in this channel"
            />
        </>
    );
}

export default function ChatCommandsChannel(props: PageProps) {
    return (
        <div className={about.page}>
            <h1 className={about.title}>Chat commands</h1>
            <Suspense fallback={<CommandList />}>
                <Channel params={props.params} />
            </Suspense>
        </div>
    );
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
    const { username } = await props.params;
    return buildMetadata({
        title: 'Chat commands',
        description: `What the therun.gg bot answers in ${decodeURIComponent(username)}'s Twitch chat.`,
    });
}
