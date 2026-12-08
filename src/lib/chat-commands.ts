import { ChatCommandsSettings } from '../../types/chat-commands.types';

export const getChatCommands = async (
    username: string,
): Promise<ChatCommandsSettings> => {
    const storyApiUrl = process.env.NEXT_PUBLIC_STORIES_API_URL as string;

    const url =
        storyApiUrl +
        '/user/' +
        encodeURIComponent(username) +
        '/chat-commands';

    const result = await fetch(url, { method: 'GET' })
        .then((response) => response.json())
        .then((body) => body.result as ChatCommandsSettings | undefined)
        .catch(() => undefined);

    return result ?? { enabled: false, disabledCommands: [], off: null };
};
