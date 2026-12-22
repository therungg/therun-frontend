import { bigMilestone } from '../arrange';
import { formatRunTime } from '../format';
import { Art, Bar } from './hero';
import { type PostProps, PostShell } from './shell';
import {
    attemptsFact,
    category,
    count,
    type Fact,
    hash,
    hoursFact,
} from './text';

export function MilestonePost({ item, actions }: PostProps) {
    const { data } = item;
    const milestone = data.milestone;
    if (!milestone) return null;
    const pb = data.pb ? formatRunTime(data.pb) : null;
    const cat = category(item);
    const big = bigMilestone(item) && item.game.art;

    const pbFact = pb ? { value: pb, label: 'PB' } : null;
    const attempts =
        data.attempts !== undefined ? attemptsFact(data.attempts) : null;
    let facts: (Fact | null)[] = [];
    let text: React.ReactNode;
    if (big) {
        text = (
            <>
                {data.attempts !== undefined &&
                    `${count(data.attempts, 'attempt')} in. `}
                {pb ? `The PB is ${pb}.` : null}
            </>
        );
    } else if (milestone.type === 'hours') {
        const hours = data.hours ?? milestone.value;
        const days = Math.floor(milestone.value / 24);
        const which = hash(item.id) % 3;
        facts = [which === 1 ? pbFact : attempts];
        text = [
            <>
                <b>{hours} hours</b> into {cat}.{pb && ` The PB is ${pb}.`}
            </>,
            <>
                Crossed <b>{milestone.value} hours</b> of {cat}.
                {data.attempts !== undefined &&
                    ` ${count(data.attempts, 'attempt')} so far.`}
            </>,
            <>
                {milestone.value} hours of {cat} is more than{' '}
                <b>{days} full days</b>.{pb && ` Best run: ${pb}.`}
            </>,
        ][which];
    } else {
        const which = hash(item.id) % 2;
        facts = [
            which === 1 ? pbFact : null,
            data.hours !== undefined ? hoursFact(data.hours) : null,
        ];
        text = [
            <>
                <b>{count(milestone.value, 'attempt')}</b> at {cat}.
                {pb && ` The PB is ${pb}.`}
            </>,
            <>
                Attempt number <b>{milestone.value.toLocaleString('en-US')}</b>{' '}
                on {cat}.
            </>,
        ][which];
    }

    return (
        <PostShell item={item} actions={actions} text={text} facts={facts}>
            {big && (
                <Art
                    item={item}
                    bar={
                        <Bar
                            value={
                                milestone.type === 'hours'
                                    ? `${milestone.value} hours`
                                    : count(milestone.value, 'attempt')
                            }
                        />
                    }
                />
            )}
        </PostShell>
    );
}
