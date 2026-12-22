import { formatRunTime } from '../format';
import { type PostProps, PostShell } from './shell';
import { attemptsFact, category, count, hash, hours, hoursFact } from './text';

export function GrindPost({ item, actions }: PostProps) {
    const { data } = item;
    if (data.attempts === undefined || data.hours === undefined) return null;
    const pb = data.pb ? formatRunTime(data.pb) : null;
    const attempts = count(data.attempts, 'attempt');
    const time = hours(data.hours);
    const pbs = data.pbs ?? 0;
    const cat = category(item);
    const pbFact = pb ? { value: pb, label: 'PB' } : null;
    const which = hash(item.id) % (pbs > 0 ? 2 : 3);
    const facts =
        pbs > 0
            ? which === 0
                ? [pbFact, hoursFact(data.hours)]
                : [attemptsFact(data.attempts)]
            : which === 0
              ? [hoursFact(data.hours)]
              : [pbFact];

    const text =
        pbs > 0
            ? [
                  <>
                      <b>{attempts}</b> at {cat} in one day, and{' '}
                      {pbs === 1 ? 'a PB' : `${pbs} PBs`} came out of it.
                  </>,
                  <>
                      {time} on {cat} in a day paid off.{' '}
                      <b>{pbs === 1 ? 'New PB' : `${pbs} new PBs`}</b>
                      {pb && `, now ${pb}`}.
                  </>,
              ][which]
            : [
                  <>
                      <b>{attempts}</b> at {cat} in one day.
                      {pb && ` The PB holds at ${pb}.`}
                  </>,
                  <>
                      <b>{time}</b> of {cat} in a day. {attempts}, no PB yet.
                  </>,
                  <>
                      Grinding {cat}: <b>{attempts}</b> in {time}.
                  </>,
              ][which];

    return (
        <PostShell item={item} actions={actions} text={text} facts={facts} />
    );
}
