import { createTwitchPlayer } from './twitch';
import { detectVod, type PlayerOptions, type VodPlayer } from './types';
import { createYouTubePlayer } from './youtube';

export type PlayerFactory = (
    el: HTMLElement,
    url: string,
    options?: PlayerOptions,
) => VodPlayer | null;

export const createVodPlayer: PlayerFactory = (el, url, options) => {
    const target = detectVod(url);
    if (!target) return null;
    return target.kind === 'youtube'
        ? createYouTubePlayer(el, target.id, options)
        : createTwitchPlayer(el, target.id, options);
};
