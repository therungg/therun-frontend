import React from 'react';
import PatronPage from '~app/(new-layout)/patron/page';
import buildMetadata from '~src/utils/metadata';

export default async function SupportPage() {
    return <PatronPage />;
}

export const metadata = buildMetadata({
    title: 'Support therun.gg',
    description:
        'Support therun.gg on Patreon. Supporters get splits backups, unlimited LiveSplit layouts, a styled name and a Discord role.',
});
