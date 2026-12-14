'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '~src/actions/session.action';
import { apiFetch } from '~src/lib/api-client';
import { confirmPermission } from '~src/rbac/confirm-permission';

export async function unblockChatterAction(chatterTwitchId: string) {
    const user = await getSession();
    confirmPermission(user, 'moderate', 'admins');

    await apiFetch(
        `/admin/chat-commands/blocks/${encodeURIComponent(chatterTwitchId)}`,
        { sessionId: user.id, method: 'DELETE' },
    );

    revalidatePath('/admin/chat-commands');
}
