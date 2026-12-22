import { apiFetch } from '~src/lib/api-client';
import type { ClipMomentsPage } from '../../types/clip-moments.types';

export interface ClipMomentsFilter {
    runner?: string;
    rule?: string;
    streamed?: boolean;
    skipped?: boolean;
    before?: number;
}

export async function getClipMoments(
    sessionId: string,
    filter: ClipMomentsFilter,
) {
    const query = new URLSearchParams({ limit: '50' });
    if (filter.runner) query.set('runner', filter.runner);
    if (filter.rule) query.set('rule', filter.rule);
    if (filter.streamed) query.set('streamed', 'true');
    if (filter.skipped) query.set('skipped', 'true');
    if (filter.before) query.set('before', String(filter.before));
    return apiFetch<ClipMomentsPage>(`/admin/clip-moments?${query}`, {
        sessionId,
    });
}
