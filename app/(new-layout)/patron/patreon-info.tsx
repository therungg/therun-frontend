import { Check } from 'react-bootstrap-icons';
import { FaPatreon, FaPaypal, FaStripeS } from 'react-icons/fa';
import { SiKofi } from 'react-icons/si';
import type { PatronMap, PatronPreferences } from 'types/patreon.types';
import { RunnerAvatar } from '~app/(new-layout)/games/[game]/leaderboard/runner-avatar';
import Link from '~src/components/link';
import { UserLink } from '~src/components/links/links';
import { PatreonName } from '~src/components/patreon/patreon-name';
import { BunnyIcon } from '~src/icons/bunny-icon';
import styles from './patron.module.scss';

const patreonUrl = 'https://patreon.com/therungg';
const stripeUrl = 'https://donate.stripe.com/8wMg2RgR3gNfblu7ss';
const koFiUrl = 'https://ko-fi.com/therungg';
const paypalUrl = 'https://www.paypal.com/ncp/payment/4MWKCJ6MY5HDQ';

const basePreview = {
    hide: false,
    featureInScrollbar: false,
    featureOnOverview: false,
    showIcon: true,
};

const previews: PatronPreferences[] = [
    {
        ...basePreview,
        customColor: { dark: '#fbbf24', light: '#d97706' },
    },
    {
        ...basePreview,
        customGradient: {
            dark: ['#60a5fa', '#a78bfa', '#f472b6'],
            light: ['#2563eb', '#7c3aed', '#db2777'],
        },
        gradientAngle: { dark: 90, light: 90 },
        bold: true,
    },
    {
        ...basePreview,
        customGradient: {
            dark: ['#fbbf24', '#f472b6', '#a78bfa', '#60a5fa', '#fbbf24'],
            light: ['#d97706', '#db2777', '#7c3aed', '#2563eb', '#d97706'],
        },
        gradientAngle: { dark: 90, light: 90 },
        gradientAnimated: true,
        bold: true,
        italic: true,
    },
];

const yes = <Check size={18} className={styles.yes} aria-label="Yes" />;

const rows: { label: string; tiers: React.ReactNode[] }[] = [
    { label: 'Golden bunny next to your name', tiers: [yes, yes, yes] },
    {
        label: 'Name style',
        tiers: ['Solid colour', 'Gradient', 'Animated'],
    },
    { label: 'Backups of your last 5 splits uploads', tiers: [yes, yes, yes] },
    {
        label: 'Daily splits snapshots kept',
        tiers: ['90 days', '180 days', 'Forever'],
    },
    {
        label: 'LiveSplit layouts (free: 5)',
        tiers: ['Unlimited', 'Unlimited', 'Unlimited'],
    },
    { label: 'Discord supporter role', tiers: [yes, yes, yes] },
    { label: 'New features before everyone else', tiers: [yes, yes, yes] },
];

export function PatreonInfo({
    session,
    patrons,
    pictures,
}: {
    session: { username: string };
    patrons: PatronMap;
    pictures: Record<string, string | null>;
}) {
    const previewName = session.username || 'YourName';

    const shown = Object.keys(patrons).filter((name) => {
        const prefs = patrons[name].preferences;
        if (!prefs) return true;
        return !prefs.hide && prefs.featureOnOverview;
    });

    return (
        <div className={styles.page}>
            <h1 className={styles.title}>Support therun.gg</h1>
            <p className={styles.intro}>
                The site costs more to run than it brings in. Patreon pays for
                the servers and the storage, and supporters get a few extras in
                return.
            </p>

            <div className={styles.pay}>
                <a
                    href={patreonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.patreon}
                >
                    <FaPatreon aria-hidden />
                    Become a patron
                </a>
                <a
                    href={koFiUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.other}
                >
                    <SiKofi aria-hidden />
                    Ko-fi
                </a>
                <a
                    href={paypalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.other}
                >
                    <FaPaypal aria-hidden />
                    PayPal
                </a>
                <a
                    href={stripeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.other}
                >
                    <FaStripeS aria-hidden />
                    Card
                </a>
            </div>
            <p className={styles.note}>
                Gave once through Ko-fi, PayPal or card? Message me on{' '}
                <Link href="/discord">Discord</Link> or through the{' '}
                <Link href="/contact">contact page</Link> and I'll turn the
                perks on for you.
                {session.username && (
                    <>
                        {' '}
                        Already on Patreon?{' '}
                        <Link href="/settings/patreon">Link your account</Link>.
                    </>
                )}
            </p>

            <section className={styles.section}>
                <h2 className={styles.sectionHead}>Tiers</h2>
                <table className={styles.tiers}>
                    <thead>
                        <tr>
                            <th>
                                <span className="visually-hidden">Perk</span>
                            </th>
                            <th>Tier 1</th>
                            <th>Tier 2</th>
                            <th>Tier 3</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>How your name looks</td>
                            {previews.map((prefs, i) => (
                                <td key={i}>
                                    <PatreonName
                                        name={previewName}
                                        preferences={prefs}
                                        tier={i + 1}
                                        size={16}
                                    />
                                </td>
                            ))}
                        </tr>
                        {rows.map((row) => (
                            <tr key={row.label}>
                                <td>{row.label}</td>
                                {row.tiers.map((value, i) => (
                                    <td key={i}>{value}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className={styles.note}>
                    Prices are on{' '}
                    <a href={patreonUrl} target="_blank" rel="noreferrer">
                        Patreon
                    </a>
                    .
                </p>
            </section>

            {shown.length > 0 && (
                <section className={styles.section}>
                    <h2 className={styles.sectionHead}>
                        Supporters
                        <span className={styles.count}>{shown.length}</span>
                    </h2>
                    <ul className={styles.supporters}>
                        {shown.map((name) => (
                            <li key={name}>
                                <RunnerAvatar
                                    name={name}
                                    picture={pictures[name]}
                                    size="sm"
                                />
                                <UserLink username={name} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}

export const PatreonBunnySvg = ({ size = 20, url = '/patron' }) => {
    return (
        <a
            href={url}
            target="_blank"
            rel="noreferrer"
            style={{ marginBottom: '4%' }}
        >
            <BunnyIcon size={size} />
        </a>
    );
};
