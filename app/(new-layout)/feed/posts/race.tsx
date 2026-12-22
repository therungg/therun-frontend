import { RunnerAvatar } from '~app/(new-layout)/games/[game]/leaderboard/runner-avatar';
import { formatGap, formatRunTime } from '../format';
import styles from './posts.module.scss';
import { type PostProps, PostShell } from './shell';
import { pick } from './text';

export function RacePost({ item, actions }: PostProps) {
    const race = item.data.race;
    if (!race || race.podium.length === 0) return null;
    const [winner, second] = race.podium;

    let text: React.ReactNode;
    if (race.entrants === 2 && second) {
        text = pick(item.id, [
            <>Beat {second.username} head to head.</>,
            <>Head to head with {second.username}, and won.</>,
        ]);
    } else {
        text = pick(item.id, [
            <>
                Won {race.name ? `"${race.name}"` : 'the race'} against{' '}
                <b>{race.entrants - 1} others</b>. {race.finishers} finished.
            </>,
            <>
                First of <b>{race.entrants}</b>. {race.finishers} finished.
            </>,
        ]);
    }

    return (
        <PostShell
            item={item}
            actions={actions}
            href={`/races/${race.id}`}
            text={text}
        >
            <ol className={styles.podium}>
                {race.podium.slice(0, 3).map((runner, i) => (
                    <li key={runner.username} className={styles.step}>
                        <span className={styles.stepPlace}>{i + 1}</span>
                        <RunnerAvatar
                            name={runner.username}
                            picture={runner.picture}
                            size="xs"
                        />
                        <span className={styles.stepName}>
                            {runner.username}
                        </span>
                        <span className={styles.stepTime}>
                            {i === 0
                                ? formatRunTime(runner.time)
                                : `+${formatGap(runner.time - winner.time)}`}
                        </span>
                    </li>
                ))}
            </ol>
        </PostShell>
    );
}
