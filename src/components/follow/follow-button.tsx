'use client';

import { useSession } from '~src/components/session-provider';
import { type FollowTarget, useFollow } from './use-follow';

export function FollowButton({
    target,
    className,
    followingClassName,
}: {
    target: FollowTarget;
    className?: string;
    followingClassName?: string;
}) {
    const session = useSession();
    const me = session.username?.toLowerCase();
    const self = target.kind === 'runner' && target.name.toLowerCase() === me;
    const shown = Boolean(session.id) && !self;
    const { ready, following, toggle } = useFollow(target, shown);

    if (!shown || !ready) return null;
    return (
        <button
            type="button"
            className={
                following ? (followingClassName ?? className) : className
            }
            onClick={toggle}
        >
            {following ? 'Unfollow' : 'Follow'}
        </button>
    );
}
