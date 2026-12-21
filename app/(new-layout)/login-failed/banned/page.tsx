import buildMetadata from '~src/utils/metadata';
import styles from '../../styles/shared/content-page.module.scss';

export const metadata = buildMetadata({
    title: 'Account banned',
    description: 'This account is banned from therun.gg.',
});

export default function LoginBannedPage() {
    return (
        <div className={styles.content}>
            <h1>Account banned</h1>
            <p>
                This account is banned from therun.gg. Think this is a mistake?{' '}
                <a href="/contact">Get in touch</a>.
            </p>
        </div>
    );
}
