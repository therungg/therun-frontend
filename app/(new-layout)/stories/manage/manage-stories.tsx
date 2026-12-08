'use server';

import React, { Suspense } from 'react';
import { ChatCommands } from '~app/(new-layout)/stories/manage/chat-commands-settings';
import { SetStoryPreferences } from '~app/(new-layout)/stories/manage/set-story-preferences';
import ShowRunStory from '~app/(new-layout)/stories/manage/show-run-story';
import { StoryDeliveryNotice } from '~app/(new-layout)/stories/manage/story-delivery-notice';
import { getSession } from '~src/actions/session.action';
import { getChatCommands } from '~src/lib/chat-commands';
import { getLiveRunForUser } from '~src/lib/live-runs';
import { getStoryOptions, getStoryPreferencesByUser } from '~src/lib/stories';
import styles from './manage-stories.module.scss';

const ManageStories = async () => {
    const session = await getSession();
    const { username } = session;
    const liveData = await getLiveRunForUser(username);
    const storyPreferences = await getStoryPreferencesByUser(session);
    const isAdmin = session.roles?.includes('admin') ?? false;
    const chatCommands = isAdmin ? await getChatCommands(username) : null;
    const allStoryOptions = await getStoryOptions();

    return (
        <>
            <div className={styles.requirements}>
                <div className={styles.requirementItem}>
                    <span className={styles.requirementIcon}>📋</span>
                    Requires at least <strong>14 started</strong> and{' '}
                    <strong>4 finished</strong> attempts for the category
                </div>
                <div className={styles.requirementItem}>
                    <span className={styles.requirementIcon}>🔗</span>
                    LiveSplit component must be enabled
                </div>
            </div>

            <ShowRunStory username={username} liveData={liveData} />

            <StoryDeliveryNotice delivery={storyPreferences.delivery ?? null} />

            {chatCommands && (
                <Suspense>
                    <ChatCommands settings={chatCommands} />
                </Suspense>
            )}

            <SetStoryPreferences
                storyPreferences={storyPreferences}
                user={session}
                storyOptions={allStoryOptions}
            />
        </>
    );
};

export default ManageStories;
