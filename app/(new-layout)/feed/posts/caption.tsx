'use client';

import { useState } from 'react';
import { PencilFill, XLg } from 'react-bootstrap-icons';
import styles from './posts.module.scss';

const LIMIT = 200;

export function Caption({
    caption,
    own,
    admin,
    onSave,
}: {
    caption: string | null;
    own: boolean;
    admin: boolean;
    onSave: (text: string | null) => Promise<string | null>;
}) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState('');
    const [error, setError] = useState<string | null>(null);

    const open = () => {
        setDraft(caption ?? '');
        setError(null);
        setEditing(true);
    };

    const save = async () => {
        const text = draft.replace(/\s+/g, ' ').trim();
        setEditing(false);
        if (text === (caption ?? '')) return;
        const failed = await onSave(text || null);
        if (failed) {
            setError(failed);
            setEditing(true);
        }
    };

    const remove = async () => {
        const failed = await onSave(null);
        if (failed) setError(failed);
    };

    if (editing) {
        const clean = draft.replace(/\s+/g, ' ').trim();
        return (
            <>
                <div className={styles.captionEdit}>
                    <input
                        className={styles.captionInput}
                        value={draft}
                        maxLength={LIMIT}
                        placeholder="Say something about it"
                        aria-label="Caption"
                        enterKeyHint="send"
                        autoFocus
                        onChange={(e) => {
                            setDraft(e.target.value);
                            setError(null);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                save();
                            }
                            if (e.key === 'Escape') {
                                setEditing(false);
                                setError(null);
                            }
                        }}
                        onBlur={() => {
                            if (draft === (caption ?? '')) setEditing(false);
                        }}
                    />
                    {draft.length >= 160 && (
                        <span
                            className={
                                draft.length >= LIMIT - 10
                                    ? `${styles.counter} ${styles.counterLow}`
                                    : styles.counter
                            }
                        >
                            {LIMIT - draft.length}
                        </span>
                    )}
                    {clean && clean !== caption && (
                        <button
                            type="button"
                            className={styles.captionPost}
                            onClick={save}
                        >
                            Post
                        </button>
                    )}
                </div>
                {error && <p className={styles.captionError}>{error}</p>}
            </>
        );
    }

    if (caption) {
        return (
            <>
                <p className={styles.caption}>
                    {caption}
                    {own && (
                        <button
                            type="button"
                            className={styles.captionTool}
                            aria-label="Edit caption"
                            title="Edit caption"
                            onClick={open}
                        >
                            <PencilFill size={12} aria-hidden />
                        </button>
                    )}
                    {admin && !own && (
                        <button
                            type="button"
                            className={styles.captionTool}
                            aria-label="Remove caption"
                            title="Remove caption"
                            onClick={remove}
                        >
                            <XLg size={12} aria-hidden />
                        </button>
                    )}
                </p>
                {error && <p className={styles.captionError}>{error}</p>}
            </>
        );
    }

    if (!own) return null;

    return (
        <>
            <button
                type="button"
                className={styles.captionPrompt}
                onClick={open}
            >
                Say something about it
            </button>
            {error && <p className={styles.captionError}>{error}</p>}
        </>
    );
}
