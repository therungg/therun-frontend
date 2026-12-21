import buildMetadata from '~src/utils/metadata';
import styles from '../styles/shared/content-page.module.scss';

export const metadata = buildMetadata({
    title: 'Login failed',
    description: 'Logging in to therun.gg did not work.',
});

export default function LoginFailedPage() {
    return (
        <div className={styles.content}>
            <h1>Login failed</h1>
            <p>
                Logging in with Twitch did not work. Please try again. If it
                keeps happening, <a href="/contact">let me know</a>.
            </p>
        </div>
    );
}
