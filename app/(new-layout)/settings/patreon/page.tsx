import { getBaseUrl } from '~src/actions/base-url.action';
import { getSession } from '~src/actions/session.action';
import {
    getUserPatreonData,
    linkPatreonAccount,
} from '~src/actions/user-patreon-data.action';
import buildMetadata from '~src/utils/metadata';
import styles from '../settings.module.scss';
import { LoginWithPatreon } from './login-with-patreon';
import { PatreonStatus } from './patreon-status';

export default async function PatreonSettingsPage(props: {
    searchParams: Promise<{ [_: string]: string }>;
}) {
    const searchParams = await props.searchParams;
    const session = await getSession();
    if (!session.id || !session.username) return null;
    const baseUrl = await getBaseUrl();
    const link =
        searchParams.code && !searchParams.scope
            ? await linkPatreonAccount(searchParams.code)
            : null;
    const data = link ? link.data : await getUserPatreonData();

    return (
        <div className={styles.pane}>
            <header className={styles.paneHeader}>
                <h1 className={styles.paneTitle}>Patreon</h1>
            </header>
            {data?.tier ? (
                <PatreonStatus tier={data.tier} />
            ) : (
                <>
                    {link?.notFound && (
                        <p role="alert">
                            No membership found for the Patreon account{' '}
                            {link.notFound}. Check that you are logged in to the
                            Patreon account you pledged with.
                        </p>
                    )}
                    {link && !link.notFound && (
                        <p role="alert">
                            Linking your Patreon account failed. Try again.
                        </p>
                    )}
                    <LoginWithPatreon session={session} baseUrl={baseUrl} />
                </>
            )}
        </div>
    );
}

export const metadata = buildMetadata({
    title: 'Patreon',
    description: 'Your Patreon supporter status and account link on therun.gg.',
    index: false,
    follow: false,
});
