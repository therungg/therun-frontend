import Link from '~src/components/link';
import { getChatCommands } from '~src/lib/chat-commands';

export async function ChatCommandsLink({ name }: { name: string }) {
    const { enabled } = await getChatCommands(name);
    if (!enabled) return null;
    return (
        <li>
            <Link href={`/chat-commands/${encodeURIComponent(name)}`}>
                Chat commands
            </Link>
        </li>
    );
}
