import Link from '~src/components/link';
import buildMetadata from '~src/utils/metadata';
import styles from './about.module.scss';

export const metadata = buildMetadata({
    title: 'About',
    description:
        'Free speedrun stats and leaderboards: live runs, splits, races, tournaments and more.',
});

interface Feature {
    name: string;
    description: string;
    href: string;
}

const groups: { label: string; features: Feature[] }[] = [
    {
        label: 'Explore',
        features: [
            {
                name: 'Leaderboards',
                description:
                    'Boards built from uploaded runs, with the splits and VOD next to each time.',
                href: '/leaderboards',
            },
            {
                name: 'Live',
                description:
                    'Runs in progress, with current pace and every split as it happens.',
                href: '/live',
            },
            {
                name: 'Splits',
                description:
                    'Every split against your sum of best, best achieved and average, with consistency and graphs.',
                href: '/greensuigi/Super%20Mario%2064/70%20Star$gameregion%3Ausantsc',
            },
            {
                name: 'Profiles',
                description:
                    'A runner’s personal bests, run history and time played per game and category.',
                href: '/abney317',
            },
            {
                name: 'Games',
                description: 'Stats and activity for every game and category.',
                href: '/games',
            },
            {
                name: 'Runs',
                description:
                    'Every finished run, filterable by game, category and runner.',
                href: '/runs',
            },
        ],
    },
    {
        label: 'Compete',
        features: [
            {
                name: 'Races',
                description: 'Race other runners. Ranked by MMR per game.',
                href: '/races',
            },
            {
                name: 'Tournaments',
                description:
                    'Leaderboard time attack tournaments with eligibility rules and live standings, scored automatically.',
                href: '/tournaments',
            },
        ],
    },
    {
        label: 'Tools',
        features: [
            {
                name: 'LiveSplit component',
                description:
                    'Uploads your splits and streams your run to the site while you play.',
                href: '/livesplit',
            },
            {
                name: 'Story mode',
                description:
                    'Posts messages about your splits and PBs in your Twitch chat during a run.',
                href: '/settings/story-mode',
            },
            {
                name: 'Twitch extension',
                description:
                    'Your stats and live splits under your stream, on Twitch.',
                href: 'https://dashboard.twitch.tv/extensions/gl1gra1r6ucnkchrswmdsefomfwxai-0.1.0',
            },
            {
                name: 'Recap',
                description:
                    'Your year in speedrunning: time played, PBs and most played games.',
                href: '/recap',
            },
        ],
    },
];

export default function About() {
    return (
        <div className={styles.page}>
            <h1 className={styles.title}>About therun.gg</h1>
            <p className={styles.intro}>
                therun.gg is a free speedrun stats and leaderboards site. Add
                the therun.gg component to LiveSplit and your runs upload and
                show live on their own.
            </p>

            {groups.map((group) => (
                <section key={group.label} className={styles.group}>
                    <h2 className={styles.groupHead}>{group.label}</h2>
                    <dl>
                        {group.features.map((feature) => (
                            <div key={feature.name} className={styles.row}>
                                <dt>
                                    {feature.href.startsWith('http') ? (
                                        <a
                                            href={feature.href}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {feature.name}
                                        </a>
                                    ) : (
                                        <Link href={feature.href}>
                                            {feature.name}
                                        </Link>
                                    )}
                                </dt>
                                <dd>{feature.description}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
            ))}

            <p className={styles.footer}>
                Questions or ideas? <Link href="/contact">Get in touch</Link> or
                join the <Link href="/discord">Discord</Link>. The site is kept
                running by <Link href="/patron">supporters</Link>.
            </p>
        </div>
    );
}
