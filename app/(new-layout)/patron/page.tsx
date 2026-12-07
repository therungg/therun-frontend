import React from 'react';
import { PatreonInfo } from '~app/(new-layout)/patron/patreon-info';
import { getAllPatrons } from '~app/api/patreons/get-all-patrons.action';
import { getSession } from '~src/actions/session.action';
import { getPatronPictures } from '~src/lib/patron-pictures';
import buildMetadata from '~src/utils/metadata';

export default async function PatronPage() {
    const [session, patrons, pictures] = await Promise.all([
        getSession(),
        getAllPatrons(),
        getPatronPictures(),
    ]);
    return (
        <PatreonInfo
            session={session}
            patrons={patrons || {}}
            pictures={pictures}
        />
    );
}

export const metadata = buildMetadata({
    title: 'Support therun.gg',
    description:
        'Support therun.gg on Patreon. Supporters get splits backups, unlimited LiveSplit layouts, a styled name and a Discord role.',
});
