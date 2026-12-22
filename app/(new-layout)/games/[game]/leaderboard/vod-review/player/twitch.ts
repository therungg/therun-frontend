import type { PlayerOptions, VodPlayer } from './types';

interface TwitchPlayerLike {
    seek(seconds: number): void;
    play(): void;
    pause(): void;
    getCurrentTime(): number;
    getDuration(): number;
    getQualities?: () => { name: string; group: string }[];
    setQuality?: (group: string) => void;
    addEventListener(event: string, cb: () => void): void;
    destroy?: () => void;
}
interface TwitchPlayerOptions {
    video: string;
    parent: string[];
    autoplay: boolean;
    width: string;
    height: string;
    time?: string;
    muted?: boolean;
}
interface TwitchNamespace {
    Player: (new (
        el: HTMLElement,
        opts: TwitchPlayerOptions,
    ) => TwitchPlayerLike) & { READY: string; PLAYING: string };
}
declare global {
    interface Window {
        Twitch?: TwitchNamespace;
    }
}

/** Twitch's name for the untranscoded broadcast in getQualities(). */
const SOURCE_QUALITY = 'chunked';

let apiPromise: Promise<TwitchNamespace> | null = null;

function loadTwitchApi(): Promise<TwitchNamespace> {
    if (typeof window === 'undefined')
        return Promise.reject(new Error('no window'));
    if (window.Twitch?.Player) return Promise.resolve(window.Twitch);
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://player.twitch.tv/js/embed/v1.js';
        s.async = true;
        s.onload = () =>
            window.Twitch
                ? resolve(window.Twitch)
                : reject(new Error('Twitch missing after load'));
        s.onerror = () => {
            apiPromise = null;
            reject(new Error('Could not load the Twitch player.'));
        };
        document.head.appendChild(s);
    });
    return apiPromise;
}

export function createTwitchPlayer(
    el: HTMLElement,
    videoId: string,
    options?: PlayerOptions,
): VodPlayer {
    let player: TwitchPlayerLike | null = null;
    // Construction is async (the embed script has to load first). If destroy()
    // runs before that — React StrictMode's mount→cleanup→mount does exactly
    // this — the late `.then` must NOT still build a player into `el`: it would
    // be an orphan iframe nobody controls, sitting on top of the real one, so
    // seeks go to the hidden player and the visible video never moves.
    let destroyed = false;
    const ready = loadTwitchApi().then(
        (Twitch) =>
            new Promise<void>((resolve) => {
                if (destroyed) return;
                const opts: TwitchPlayerOptions = {
                    video: videoId,
                    // Same allow-list vod.tsx uses, plus wherever we're actually
                    // running (preview deploys, LAN dev hosts).
                    parent: Array.from(
                        new Set([
                            'localhost',
                            'therun.gg',
                            window.location.hostname,
                        ]),
                    ),
                    autoplay: false,
                    width: '100%',
                    height: '100%',
                };
                if (options?.start) {
                    const t = Math.floor(options.start);
                    opts.time = `${Math.floor(t / 3600)}h${Math.floor((t % 3600) / 60)}m${t % 60}s`;
                }
                if (options?.muted !== undefined) opts.muted = options.muted;
                player = new Twitch.Player(el, opts);
                // Auto quality can drop to a 30 fps transcode, and then a
                // one-frame step on a 60 fps grid shows the same picture twice.
                // Pin the source; the quality list only fills in once the
                // video loads, so try again when it starts playing.
                const pinSource = () => {
                    const source = player
                        ?.getQualities?.()
                        .find((q) => q.group === SOURCE_QUALITY);
                    if (source) player?.setQuality?.(source.group);
                };
                player.addEventListener(Twitch.Player.READY, () => {
                    pinSource();
                    resolve();
                });
                player.addEventListener(Twitch.Player.PLAYING, pinSource);
            }),
    );
    return {
        ready,
        supportsRate: false,
        seek(seconds) {
            player?.pause();
            player?.seek(Math.max(0, seconds));
        },
        play: () => player?.play(),
        pause: () => player?.pause(),
        getTime: () => player?.getCurrentTime() ?? 0,
        setRate: () => {
            // Twitch doesn't support playback rate changes
        },
        duration: () => {
            const d = player?.getDuration() ?? 0;
            return d > 0 ? d : null;
        },
        destroy: () => {
            destroyed = true;
            player?.destroy?.();
            el.replaceChildren();
            player = null;
        },
    };
}
