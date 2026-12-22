'use client';

import { useState } from 'react';
import { formatGap, formatRunTime } from '../format';
import styles from './posts.module.scss';
import { type PostProps, PostShell } from './shell';
import { pick } from './text';

const PLATFORM =
    /^(pc|console|consoles|mobile|web|browser|emulator|emu|steam|mac|linux|android|ios|switch|switch 2|n64|nintendo 64|nintendo switch|gamecube|gcn|wii|wii u|3ds|ds|gba|gbc|nes|snes|ps[1-5]|playstation( [1-5])?|xbox( 360| one| series [xs])?)$/i;

const answers = new Map<number, number>();

export function QuizPost({ item, actions }: PostProps) {
    const [picked, setPicked] = useState(answers.get(item.id) ?? null);
    const quiz = item.data.quiz;
    if (!quiz || quiz.options.length < 2) return null;
    const right = quiz.options[quiz.answer];
    const display = item.category?.display ?? '';
    const name =
        display.length <= 24 && !PLATFORM.test(display) ? display : null;

    const answer = (i: number) => {
        answers.set(item.id, i);
        setPicked(i);
    };

    let result = item.data.boardSize
        ? `${item.data.boardSize.toLocaleString('en-US')} runners on this board.`
        : '';
    if (picked === quiz.answer) result = 'Right.';
    else if (picked !== null) {
        result = `Off by ${formatGap(Math.abs(quiz.options[picked] - right))}. It is ${formatRunTime(right)}.`;
    }

    return (
        <PostShell
            item={item}
            actions={actions}
            text={pick(
                item.id,
                name
                    ? [
                          `What is the world record in ${name}?`,
                          `Guess the world record in ${name}.`,
                          `Which of these is the world record in ${name}?`,
                          `Pick the real ${name} world record.`,
                      ]
                    : [
                          "What's the world record here?",
                          'Guess the world record here.',
                          'Which of these is the world record?',
                          'Pick the real world record.',
                      ],
            )}
        >
            <div className={styles.quiz}>
                <div className={styles.options}>
                    {quiz.options.map((time, i) => (
                        <button
                            key={time}
                            type="button"
                            className={
                                picked === null
                                    ? styles.option
                                    : i === quiz.answer
                                      ? `${styles.option} ${styles.right}`
                                      : i === picked
                                        ? `${styles.option} ${styles.wrong}`
                                        : `${styles.option} ${styles.dim}`
                            }
                            disabled={picked !== null}
                            onClick={() => answer(i)}
                        >
                            {formatRunTime(time)}
                        </button>
                    ))}
                </div>
                <p
                    aria-live="polite"
                    className={
                        picked === null
                            ? styles.quizResult
                            : picked === quiz.answer
                              ? `${styles.quizResult} ${styles.ahead}`
                              : `${styles.quizResult} ${styles.danger}`
                    }
                >
                    {result}
                </p>
            </div>
        </PostShell>
    );
}
