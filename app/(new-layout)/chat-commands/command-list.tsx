import { ALIASES } from '../../../types/chat-commands.types';
import about from '../about/about.module.scss';
import styles from './chat-commands.module.scss';

interface Command {
    name: string;
    usage: string;
    more?: [string, string][];
    answer: string;
}

const commands: Command[] = [
    {
        name: '!pb',
        usage: '!pb [@name] [game category]',
        more: [
            [
                '!pb',
                'No game typed: the game and category the streamer is running now, or ran last.',
            ],
            [
                '!pb sm64 70 star virtual console',
                'A game, a category and, after it, a subcategory. Short names like sm64 work.',
            ],
            ['!pb @name', 'Someone else.'],
        ],
        answer: 'Hades Any%: PB is 6:53 (38th of 2,140), set 5 weeks ago.',
    },
    {
        name: '!sob',
        usage: '!sob [@name] [game category]',
        answer: 'Celeste Any%: sum of best is 26:41 (-38.0 vs PB).',
    },
    {
        name: '!bpt',
        usage: '!bpt [@name] [game category]',
        answer: 'Spyro the Dragon 120%: best possible time is 1:18:30 (-1:12 vs PB), on Tree Tops (21/35).',
    },
    {
        name: '!timesaves',
        usage: '!timesaves [@name] [game category]',
        answer: 'Hollow Knight Any% NMG: most time to save on Hornet (14.2s), Mantis Lords (9.0s), Soul Master (6.4s).',
    },
    {
        name: '!pace',
        usage: '!pace [@name] [comparison]',
        more: [
            [
                '!pace best segments',
                'Against another comparison the runner has in LiveSplit. sob and avg work too.',
            ],
        ],
        answer: 'Super Metroid Any%: at 31:05, on Ridley (17/21), 12.3s behind PB, best possible 43:50.',
    },
    {
        name: '!split',
        usage: '!split [@name] [3, a split name or previous]',
        more: [
            ['!split 3', 'The third split.'],
            ['!split bowser', 'The first split that starts with bowser.'],
            ['!split previous', 'The split before the current one.'],
        ],
        answer: 'Bowser in the Fire Sea: this run 21:40 (-12.3), Personal Best 21:52.',
    },
    {
        name: '!segment',
        usage: '!segment [@name] [3, a split name or previous]',
        answer: 'Bowser in the Fire Sea: this run 1:14 (+2.1), gold 1:12, Personal Best 1:12, run ends here 23% of the time.',
    },
    {
        name: '!golds',
        usage: '!golds [@name]',
        answer: "2 golds this run: Whomp's Fortress (-0.8), Jolly Roger Bay (-1.4).",
    },
    {
        name: '!last',
        usage: '!last [finished or pb] [@name] [game category]',
        more: [
            ['!last finished', 'The last run that made it to the end.'],
            ['!last pb', 'The last PB.'],
        ],
        answer: 'Dark Souls Any%: last run was a reset on Quelaag (6/15) after 14:40, on 11 Dec 2026 (yesterday).',
    },
    {
        name: '!session',
        usage: '!session [@name]',
        answer: 'This session, Hollow Knight Any% NMG: 9 runs, 1 finished, 0 PBs, 1:10:02 played.',
    },
    {
        name: '!attempts',
        usage: '!attempts [@name] [game category]',
        more: [['!attempts all', 'All games added up.']],
        answer: 'Hollow Knight Any% NMG: 1,840 attempts, 212 finished (12%), 610 hours played.',
    },
    {
        name: '!resets',
        usage: '!resets [@name] [game category]',
        answer: 'Dark Souls Any%: runs end most on Asylum Demon (41%), Quelaag (14%), Ornstein and Smough (11%).',
    },
    {
        name: '!wr',
        usage: '!wr [game category]',
        more: [
            [
                '!wr sm64',
                'Only a game, no category: the WR of its biggest main categories.',
            ],
        ],
        answer: 'Portal Inbounds: WR is 9:58 by @jumpingbun, set 3 months ago.',
    },
    {
        name: '!top',
        usage: '!top [5] [game category]',
        answer: 'Super Mario Odyssey Any%: 1. @jumpingbun 56:12, 2. @bunnybutt 56:30 (+18.0), 3. @hoppingbun 56:44 (+32.0).',
    },
    {
        name: '!rank',
        usage: '!rank 5 [game category]',
        more: [['!rank 10-15', 'Several places at once, 10 at most.']],
        answer: 'Cuphead All Bosses: 5th is @hoppingbun with 23:51 (+41.0 vs WR).',
    },
    {
        name: '!gap',
        usage: '!gap [@name] [5] [game category]',
        more: [
            ['!gap 5', 'To 5th place.'],
            ['!gap @name', 'To the PB of another runner.'],
            ['!gap @name 5', 'That runner to 5th place.'],
        ],
        answer: 'Super Mario 64 70 Star: 17.0s behind 36th, @hoppingbun with 47:01.',
    },
    {
        name: '!race',
        usage: '!race [@name]',
        answer: 'Celeste Any% race: at 12:34, 2nd of 6, 14.0s behind @jumpingbun. https://therun.gg/races/abc123',
    },
    {
        name: '!vod',
        usage: '!vod [@name] [game category]',
        more: [['!vod wr', 'The video of the world record.']],
        answer: 'Super Mario Sunshine Any% PB (1:14:12): https://www.twitch.tv/videos/123456789',
    },
    {
        name: '!stats',
        usage: '!stats [@name] [game category]',
        answer: 'Elden Ring Any% stats: https://therun.gg/users/runningbun/Elden%20Ring/Any%25',
    },
    {
        name: '!splits',
        usage: '!splits [@name]',
        answer: 'runningbun, All splits and detailed stats here: https://therun.gg/live/runningbun',
    },
    {
        name: '!board',
        usage: '!board [game category]',
        answer: 'Undertale Neutral: https://therun.gg/games/undertale?board=Neutral',
    },
    {
        name: '!therun',
        usage: '!therun [@name]',
        answer: 'https://therun.gg/users/runningbun',
    },
    {
        name: '!commands',
        usage: '!commands [command]',
        more: [['!commands pb', 'How to type one command.']],
        answer: '!pb [@name] [game category]: PB and place on the board.',
    },
];

export function CommandList({
    disabled = [],
    offNote = 'off in your channel',
}: {
    disabled?: string[];
    offNote?: string;
}) {
    return (
        <dl className={styles.list}>
            {commands.map((command) => {
                const also = Object.keys(ALIASES)
                    .filter((a) => `!${ALIASES[a]}` === command.name)
                    .map((a) => `!${a}`);
                const off = disabled.includes(command.name.slice(1));
                return (
                    <div
                        key={command.name}
                        className={`${about.row} ${off ? styles.off : ''}`}
                    >
                        <dt>
                            {also.length ? (
                                <span
                                    className={styles.aliased}
                                    title={`Also ${also.join(', ')}`}
                                >
                                    {command.name}
                                </span>
                            ) : (
                                command.name
                            )}
                            {off && (
                                <span className={styles.offNote}>
                                    {offNote}
                                </span>
                            )}
                            {also.length > 0 && (
                                <span className={styles.also}>
                                    also {also.join(', ')}
                                </span>
                            )}
                        </dt>
                        <dd>
                            <p className={styles.usage}>{command.usage}</p>
                            {command.more?.map(([typed, does]) => (
                                <p key={typed} className={styles.more}>
                                    <span>{typed}</span> {does}
                                </p>
                            ))}
                            <p className={styles.answer}>{command.answer}</p>
                        </dd>
                    </div>
                );
            })}
        </dl>
    );
}
