'use server';

import type { UserPatreonData } from '~app/(new-layout)/settings/appearance/patreon-section';
import { getBaseUrl } from '~src/actions/base-url.action';
import { getSession } from '~src/actions/session.action';
import { safeEncodeURI } from '~src/utils/uri';

const patreonApiBaseUrl = process.env.NEXT_PUBLIC_PATREON_API_URL;
const patreonLoginUrl = process.env.NEXT_PUBLIC_PATREON_LOGIN_URL;

export const linkPatreonAccount = async (
    code: string,
): Promise<{ data: UserPatreonData | null; notFound?: string }> => {
    const baseUrl = await getBaseUrl();
    const session = await getSession();

    if (!baseUrl || !session.id) {
        return { data: null };
    }

    const base = safeEncodeURI(`${baseUrl}/settings/patreon`);
    const loginUrl = `${patreonLoginUrl}?code=${code}&redirect_uri=${base}&session_id=${session.id}`;

    const patreonLinkData = await fetch(loginUrl);

    if (patreonLinkData.status === 404) {
        const { patreonName } = await patreonLinkData.json();
        return { data: null, notFound: patreonName };
    }

    if (!patreonLinkData.ok) {
        return { data: null };
    }

    return { data: await patreonLinkData.json() };
};

export const getUserPatreonData = async (): Promise<UserPatreonData | null> => {
    const baseUrl = await getBaseUrl();

    if (!baseUrl) {
        return null;
    }

    const session = await getSession();

    if (session.username) {
        const patreonDataUrl = `${patreonApiBaseUrl}/patreon/${session.username}`;
        const patreonLinkData = await fetch(patreonDataUrl, {
            cache: 'no-store',
        });

        return patreonLinkData.json();
    }

    return null;
};
