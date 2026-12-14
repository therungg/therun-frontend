'use server';

import { updateTag } from 'next/cache';
import { chatCommandsTag } from '~src/lib/chat-commands';
import type { CommandName, SaveResult } from '../../types/chat-commands.types';
import { getSession } from './session.action';

const apiUrl = process.env.NEXT_PUBLIC_STORIES_API_URL as string;

export async function saveChatCommands(input: {
    enabled: boolean;
    disabledCommands: CommandName[];
}): Promise<SaveResult> {
    const session = await getSession();

    const result = await fetch(
        apiUrl + `/user/${encodeURIComponent(session.username)}/chat-commands`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${session.id}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(input),
        },
    )
        .then((response) => response.json())
        .then((body) => body.result as SaveResult | undefined)
        .catch(() => undefined);

    if (result?.ok) updateTag(chatCommandsTag(session.username));

    return result ?? { ok: false, code: 'twitch_error' };
}
