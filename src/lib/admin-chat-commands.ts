import { apiFetch } from '~src/lib/api-client';
import type {
    ChatCommandsOverview,
    ChatCommandUsesPage,
} from '../../types/chat-commands.types';

export interface ChatCommandUsesFilter {
    channel?: string;
    chatter?: string;
    command?: string;
    failed?: boolean;
    before?: number;
}

export async function getChatCommandsOverview(sessionId: string) {
    return apiFetch<ChatCommandsOverview>('/admin/chat-commands/overview', {
        sessionId,
    });
}

export async function getChatCommandUses(
    sessionId: string,
    filter: ChatCommandUsesFilter,
) {
    const query = new URLSearchParams({ limit: '50' });
    if (filter.channel) query.set('channel', filter.channel);
    if (filter.chatter) query.set('chatter', filter.chatter);
    if (filter.command) query.set('command', filter.command);
    if (filter.failed) query.set('failed', 'true');
    if (filter.before) query.set('before', String(filter.before));
    return apiFetch<ChatCommandUsesPage>(`/admin/chat-commands/uses?${query}`, {
        sessionId,
    });
}
