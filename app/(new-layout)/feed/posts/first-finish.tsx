import { formatRunTime } from '../format';
import { type PostProps, PostShell } from './shell';
import { attemptsFact, category, count, hash, hours, hoursFact } from './text';

export function FirstFinishPost({ item, actions }: PostProps) {
    const { data } = item;
    if (data.time === undefined) return null;
    const time = formatRunTime(data.time);
    const attempts =
        data.attempts !== undefined ? count(data.attempts, 'attempt') : null;
    const spent = data.hours !== undefined ? hours(data.hours) : null;
    const cat = category(item);

    const which = hash(item.id) % 3;
    const text = [
        attempts ? (
            <>
                First finish after <b>{attempts}</b>. {time} in {cat}.
            </>
        ) : (
            <>
                First finish in {cat}: <b>{time}</b>.
            </>
        ),
        spent ? (
            <>
                {spent} in, the first full run of {cat}: <b>{time}</b>.
            </>
        ) : (
            <>
                The first full run of {cat}: <b>{time}</b>.
            </>
        ),
        <>
            Finished {cat} for the first time. <b>{time}</b>
            {attempts && `, after ${attempts}`}.
        </>,
    ][which];

    return (
        <PostShell
            item={item}
            actions={actions}
            text={text}
            facts={[
                which === 1 && data.attempts !== undefined
                    ? attemptsFact(data.attempts)
                    : null,
                which !== 1 && data.hours !== undefined
                    ? hoursFact(data.hours)
                    : null,
            ]}
        />
    );
}
