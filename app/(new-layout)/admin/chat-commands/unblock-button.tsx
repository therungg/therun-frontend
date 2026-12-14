'use client';

import { useTransition } from 'react';
import styles from '../admin.module.scss';
import { unblockChatterAction } from './actions/unblock-chatter.action';

export const UnblockButton = ({
    chatterTwitchId,
}: {
    chatterTwitchId: string;
}) => {
    const [pending, startTransition] = useTransition();

    return (
        <button
            className={styles.btnOutline}
            disabled={pending}
            onClick={() =>
                startTransition(() => unblockChatterAction(chatterTwitchId))
            }
        >
            {pending ? 'Unblocking...' : 'Unblock'}
        </button>
    );
};
