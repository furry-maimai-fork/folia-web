import type { OnlineLyricsState, SongResult } from '../types';
import { parseEnhancedLRC } from '../utils/lyrics/parserCore';
import { DEMO_TRACKS, type DemoTrack } from './demoTracks';

// src/demo/demoLibrary.ts
// 内置示例曲库：把 public/demo 下的静态音频与封面包装成正常的 SongResult，并给播放链路提供
// 「这是示例歌曲」的判定、音频地址和已解析好的逐字歌词。
//
// 示例歌曲借用在线歌曲的形状（sourceRef.providerId = 'demo'），但不注册任何 provider：
// 播放与歌词在 services/onlinePlayback.ts 的入口处直接认这个 id，不向平台发请求。
// 这个文件只做纯数据与歌词解析，不碰 store，启动时的播种在 seed.ts。

export const DEMO_PROVIDER_ID = 'demo';

const audioUrlOf = (track: DemoTrack): string => `${import.meta.env.BASE_URL}demo/audio/${track.id}.mp3`;
const coverUrlOf = (track: DemoTrack): string => `${import.meta.env.BASE_URL}demo/covers/${track.id}.jpg`;

const buildSong = (track: DemoTrack): SongResult => ({
    id: track.id,
    name: track.title,
    artists: [{ id: 'demo-artist', name: track.artist }],
    album: { id: 'demo-album', name: track.album, coverUrl: coverUrlOf(track) },
    durationMs: track.durationMs,
    sourceRef: { kind: 'online', providerId: DEMO_PROVIDER_ID, mediaId: track.id },
});

/** The queue every fresh visit starts from, in the order the wall shows it. */
export const DEMO_SONGS: SongResult[] = DEMO_TRACKS.map(buildSong);

const trackById = new Map(DEMO_TRACKS.map(track => [track.id, track]));

const demoMediaIdOf = (song: SongResult | null | undefined): string | null => (
    song?.sourceRef?.kind === 'online' && song.sourceRef.providerId === DEMO_PROVIDER_ID
        ? String(song.sourceRef.mediaId)
        : null
);

const isDemoSongOfTrack = (song: SongResult | null | undefined): song is SongResult => (
    demoMediaIdOf(song) !== null && trackById.has(demoMediaIdOf(song) as string)
);

/** Whether `song` is one of the bundled demo tracks. Reads the source ref, so copies made by the player still answer. */
export const isDemoSong = (song: SongResult | null | undefined): boolean => isDemoSongOfTrack(song);

export const demoTrackOf = (song: SongResult | null | undefined): DemoTrack | null => {
    if (!isDemoSongOfTrack(song)) return null;
    return trackById.get(demoMediaIdOf(song) as string) ?? null;
};

export const demoAudioUrlOf = (song: SongResult): string | null => {
    const track = demoTrackOf(song);
    return track ? audioUrlOf(track) : null;
};

export const demoCoverUrlOf = (song: SongResult): string | null => {
    const track = demoTrackOf(song);
    return track ? coverUrlOf(track) : null;
};

const lyricsStateCache = new Map<string, OnlineLyricsState>();

/** 示例歌词放在 public/demo/lyrics/<id>.lrc：不进 JS bundle，启动时按 BASE_URL 拉取再解析。 */
export const preloadDemoLyrics = async (): Promise<void> => {
    await Promise.all(DEMO_TRACKS.map(async track => {
        if (lyricsStateCache.has(track.id)) return;
        try {
            const response = await fetch(`${import.meta.env.BASE_URL}demo/lyrics/${track.id}.lrc`);
            if (!response.ok) return;
            const lyrics = parseEnhancedLRC(await response.text());
            lyricsStateCache.set(track.id, {
                lyricsSource: 'online',
                hasOnlineOverride: true,
                onlineOverrideLyrics: lyrics,
                matchedSongId: track.id,
                matchedIsPureMusic: false,
            });
        } catch (error) {
            console.warn('[Demo] Failed to load demo lyrics', error);
        }
    }));
};

/** The bundled lyrics as the online-lyrics state playback already understands: an online override, so nothing is searched for. */
export const demoLyricsStateOf = (song: SongResult | null | undefined): OnlineLyricsState | null => {
    const track = demoTrackOf(song);
    if (!track) return null;
    const cached = lyricsStateCache.get(track.id);
    if (cached) return cached;
    if (!track.lrc) return null;
    try {
        const lyrics = parseEnhancedLRC(track.lrc);
        const state: OnlineLyricsState = {
            lyricsSource: 'online',
            hasOnlineOverride: true,
            onlineOverrideLyrics: lyrics,
            matchedSongId: track.id,
            matchedIsPureMusic: false,
        };
        lyricsStateCache.set(track.id, state);
        return state;
    } catch (error) {
        console.warn('[Demo] Failed to parse the bundled lyrics', error);
        return null;
    }
};

export const demoLyricsOf = (song: SongResult | null | undefined) => demoLyricsStateOf(song)?.onlineOverrideLyrics ?? null;
