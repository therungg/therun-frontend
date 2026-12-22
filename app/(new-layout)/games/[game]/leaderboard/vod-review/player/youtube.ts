import type { PlaybackRate, PlayerOptions, VodPlayer } from './types';

// Minimal typing of the parts of the IFrame API we use.
interface YTPlayerLike {
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    playVideo(): void;
    pauseVideo(): void;
    getCurrentTime(): number;
    getDuration(): number;
    setPlaybackRate(rate: number): void;
    destroy(): void;
}
interface YTEvents {
    onReady: () => void;
    onError: (e: unknown) => void;
    onStateChange?: (e: { data: number }) => void;
}
interface YTNamespace {
    Player: new (
        el: HTMLElement,
        opts: {
            videoId: string;
            playerVars: Record<string, string | number>;
            events: YTEvents;
        },
    ) => YTPlayerLike;
}
declare global {
    interface Window {
        YT?: YTNamespace;
        onYouTubeIframeAPIReady?: () => void;
    }
}

let apiPromise: Promise<YTNamespace> | null = null;

/** Load https://www.youtube.com/iframe_api once per page. */
function loadYouTubeApi(): Promise<YTNamespace> {
    if (typeof window === 'undefined')
        return Promise.reject(new Error('no window'));
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            prev?.();
            if (window.YT) resolve(window.YT);
            else reject(new Error('YT missing after ready'));
        };
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.onerror = () => {
            apiPromise = null;
            reject(new Error('Could not load the YouTube player.'));
        };
        document.head.appendChild(s);
    });
    return apiPromise;
}

export function createYouTubePlayer(
    el: HTMLElement,
    videoId: string,
    options?: PlayerOptions,
): VodPlayer {
    let player: YTPlayerLike | null = null;
    // Create an inner container so the YouTube API can replace it without
    // affecting React's reference to el. React only owns el (which stays empty);
    // YouTube replaces the inner div, which React never tracked.
    const inner = document.createElement('div');
    el.appendChild(inner);
    const playerVars: Record<string, string | number> = {
        enablejsapi: 1,
        origin: window.location.origin,
        rel: 0,
        controls: 1,
        playsinline: 1,
    };
    if (options?.start) playerVars.start = Math.floor(options.start);
    if (options?.muted) playerVars.mute = 1;
    const ready = loadYouTubeApi().then(
        (YT) =>
            new Promise<void>((resolve, reject) => {
                const events: YTEvents = {
                    onReady: () => resolve(),
                    onError: () =>
                        reject(
                            new Error('The YouTube player refused this video.'),
                        ),
                };
                if (options?.loop) {
                    events.onStateChange = (e) => {
                        if (e.data !== 0) return;
                        player?.seekTo(options.start ?? 0, true);
                        player?.playVideo();
                    };
                }
                player = new YT.Player(inner, {
                    videoId,
                    playerVars,
                    events,
                });
            }),
    );
    return {
        ready,
        supportsRate: true,
        seek(seconds) {
            player?.pauseVideo();
            player?.seekTo(Math.max(0, seconds), true);
        },
        play: () => player?.playVideo(),
        pause: () => player?.pauseVideo(),
        getTime: () => player?.getCurrentTime() ?? 0,
        setRate: (rate: PlaybackRate) => player?.setPlaybackRate(rate),
        duration: () => {
            const d = player?.getDuration() ?? 0;
            return d > 0 ? d : null;
        },
        destroy: () => {
            player?.destroy();
            el.replaceChildren();
            player = null;
        },
    };
}
