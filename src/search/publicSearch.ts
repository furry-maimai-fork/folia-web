import type { OnlineLyricsState, SongResult, UnifiedSong } from '../types';
import { parseEnhancedLRC } from '../utils/lyrics/parserCore';

// src/search/publicSearch.ts
// 纯静态站没有自己的音乐后端：搜索结果来自第三方公开聚合 API。
//   网易云：落月 API（api.vkeys.cn）搜索/歌词 + GDStudio 取播放地址（https）。
//    QQ  ：落月 API（api.vkeys.cn）搜索/歌词/取链（多为试听片段）。
//    酷狗：Meting（api.i-meto.com）搜索/歌词；公开实例不提供播放地址。
// 这些地址随时可能限流、改字段或下线；失败时搜索页显示空结果，播放给一条失败提示。

export type PublicPlatform = 'netease' | 'qq' | 'kugou';

export const PUBLIC_PLATFORMS: readonly PublicPlatform[] = ['netease', 'qq', 'kugou'];

const VKEYS = 'https://api.vkeys.cn';
const GDStudio = 'https://music-api.gdstudio.xyz/api.php';
const METING = 'https://api.i-meto.com/meting/api';

export const isPublicPlatform = (value: unknown): value is PublicPlatform => (
    typeof value === 'string' && (PUBLIC_PLATFORMS as readonly string[]).includes(value)
);

/** A song found through the public adapter (its platform is not registered as a provider). */
export const isPublicSong = (song: SongResult | null | undefined): boolean => Boolean(
    song && isPublicPlatform((song as SongResult & { publicPlatform?: unknown }).publicPlatform),
);

const DURATION_PATTERN = /^(?:(\d+)\s*分)?\s*(?:(\d+)\s*秒)?$/;

/** "4分29秒" → ms; 认不出时 0。 */
const parseDurationMs = (value: unknown): number => {
    if (typeof value === 'number' && Number.isFinite(value)) return value > 1000 ? value : value * 1000;
    if (typeof value !== 'string') return 0;
    const match = DURATION_PATTERN.exec(value.trim());
    if (!match) return 0;
    const minutes = Number(match[1] ?? 0);
    const seconds = Number(match[2] ?? 0);
    return (minutes * 60 + seconds) * 1000;
};

const httpsUrl = (value: unknown): string | undefined => {
    if (typeof value !== 'string' || !value) return undefined;
    return value.replace(/^http:\/\//i, 'https://');
};

const firstText = (value: unknown): string => (typeof value === 'string' ? value : '');

const artistsOf = (value: unknown) => firstText(value)
    .split(/\s*[/、,，]\s*/)
    .map(name => name.trim())
    .filter(Boolean)
    .map((name, index) => ({ id: `public-artist-${index}`, name }));

type PublicSearchItem = Record<string, unknown>;

const songFromNetease = (item: PublicSearchItem): UnifiedSong => {
    const id = String(item.id ?? item.song_id ?? '');
    const coverUrl = httpsUrl(item.cover ?? item.pic ?? item.album_pic);
    return {
        id,
        name: firstText(item.song ?? item.name ?? item.title),
        artists: artistsOf(item.singer ?? item.artist ?? item.artists),
        album: { id: String(item.album ?? ''), name: firstText(item.album), coverUrl },
        durationMs: parseDurationMs(item.interval ?? item.duration),
        sourceRef: { kind: 'online', providerId: 'netease', mediaId: id },
        publicPlatform: 'netease',
    } as UnifiedSong;
};

const songFromQq = (item: PublicSearchItem): UnifiedSong => {
    const mid = String(item.mid ?? item.songmid ?? item.id ?? '');
    const coverUrl = httpsUrl(item.cover ?? item.pic ?? item.album_pic);
    return {
        id: String(item.id ?? mid),
        name: firstText(item.song ?? item.title ?? item.name),
        artists: artistsOf(item.singer ?? item.artist),
        album: { id: String(item.album ?? ''), name: firstText(item.album), coverUrl },
        durationMs: parseDurationMs(item.interval ?? item.duration),
        sourceRef: { kind: 'online', providerId: 'qq', mediaId: mid },
        publicPlatform: 'qq',
        publicMid: mid,
    } as UnifiedSong;
};

const songFromKugou = (item: PublicSearchItem): UnifiedSong => {
    const url = firstText(item.url);
    let hash = String(item.id ?? '');
    try {
        const parsed = new URL(url);
        hash = parsed.searchParams.get('id') ?? hash;
    } catch {
        // Meting's URL is the only place the hash is named; without it the row still shows.
    }
    return {
        id: hash || firstText(item.title),
        name: firstText(item.title ?? item.name),
        artists: artistsOf(item.author ?? item.artist ?? item.singer),
        album: { id: '', name: firstText(item.album), coverUrl: httpsUrl(item.pic) },
        durationMs: parseDurationMs(item.duration ?? item.interval),
        sourceRef: { kind: 'online', providerId: 'kugou', mediaId: hash },
        publicPlatform: 'kugou',
        publicLyricUrl: httpsUrl(item.lrc),
    };
};

const parseJson = async (response: Response): Promise<unknown> => {
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch {
        throw new Error(`Public API returned a non-JSON response (${response.status})`);
    }
};

const dataArray = (payload: unknown): PublicSearchItem[] => {
    if (Array.isArray(payload)) return payload as PublicSearchItem[];
    const data = (payload as { data?: unknown })?.data;
    return Array.isArray(data) ? data as PublicSearchItem[] : [];
};

const searchNetease = async (query: string): Promise<UnifiedSong[]> => {
    const response = await fetch(`${VKEYS}/v2/music/netease?word=${encodeURIComponent(query)}`);
    const payload = await parseJson(response);
    return dataArray(payload).map(songFromNetease).filter(song => song.name);
};

const searchQq = async (query: string): Promise<UnifiedSong[]> => {
    const response = await fetch(`${VKEYS}/v2/music/tencent/search/song?word=${encodeURIComponent(query)}&num=30`);
    const payload = await parseJson(response);
    return dataArray(payload).map(songFromQq).filter(song => song.name);
};

const searchKugou = async (query: string): Promise<UnifiedSong[]> => {
    const response = await fetch(`${METING}?server=kugou&type=search&id=${encodeURIComponent(query)}`);
    const payload = await parseJson(response);
    return dataArray(payload).map(songFromKugou).filter(song => song.name);
};

/** Search one public platform; an unavailable aggregator answers an empty list. */
export const searchPublicSongs = async (platform: PublicPlatform, query: string): Promise<UnifiedSong[]> => {
    try {
        if (platform === 'netease') return await searchNetease(query);
        if (platform === 'qq') return await searchQq(query);
        return await searchKugou(query);
    } catch (error) {
        console.warn(`[PublicSearch] ${platform} search failed`, error);
        return [];
    }
};

const searchCache = new Map<string, UnifiedSong[]>();

export const searchPublicSongsCached = async (platform: PublicPlatform, query: string): Promise<UnifiedSong[]> => {
    const key = `${platform}:${query.trim().toLowerCase()}`;
    const cached = searchCache.get(key);
    if (cached) return cached;
    const results = await searchPublicSongs(platform, query);
    searchCache.set(key, results);
    return results;
};

const publicSongOf = (song: SongResult) => song as SongResult & {
    publicPlatform?: PublicPlatform;
    publicMid?: string;
    publicLyricUrl?: string;
    albumCoverFallback?: string;
};

/** The playable address of a public-platform song; null where the aggregator has none (Kugou) or refuses. */
export const resolvePublicAudioUrl = async (song: SongResult): Promise<string | null> => {
    const meta = publicSongOf(song);
    const platform = meta.publicPlatform;
    if (!platform || platform === 'kugou') return null;
    try {
        if (platform === 'netease') {
            const id = encodeURIComponent(String(song.sourceRef?.kind === 'online' ? song.sourceRef.mediaId : song.id));
            const response = await fetch(`${GDStudio}?types=url&source=netease&id=${id}&br=320`);
            const payload = await parseJson(response) as { url?: unknown };
            return httpsUrl(payload.url) ?? null;
        }
        const mid = encodeURIComponent(meta.publicMid ?? String(song.id));
        const response = await fetch(`${VKEYS}/v2/music/tencent/geturl?mid=${mid}&quality=0`);
        const payload = await parseJson(response) as { data?: { url?: unknown } };
        return httpsUrl(payload.data?.url) ?? null;
    } catch (error) {
        console.warn(`[PublicSearch] ${platform} audio URL failed`, error);
        return null;
    }
};

const lyricCache = new Map<string, OnlineLyricsState | null>();

/** The public platform's lyrics as an online override, so the app shows them without any provider. */
export const loadPublicLyricsState = async (song: SongResult): Promise<OnlineLyricsState | null> => {
    const meta = publicSongOf(song);
    const platform = meta.publicPlatform;
    if (!platform) return null;
    const cacheKey = `${platform}:${String(song.sourceRef?.kind === 'online' ? song.sourceRef.mediaId : song.id)}`;
    if (lyricCache.has(cacheKey)) return lyricCache.get(cacheKey) ?? null;
    try {
        let lrc = '';
        if (platform === 'kugou') {
            if (!meta.publicLyricUrl) throw new Error('Kugou lyric URL missing');
            const response = await fetch(meta.publicLyricUrl);
            lrc = await response.text();
        } else {
            const id = platform === 'netease'
                ? encodeURIComponent(String(song.sourceRef?.kind === 'online' ? song.sourceRef.mediaId : song.id))
                : encodeURIComponent(String(song.id));
            const response = await fetch(`${VKEYS}/v2/music/${platform === 'netease' ? 'netease' : 'tencent'}/lyric?id=${id}`);
            const payload = await parseJson(response) as { data?: { lrc?: unknown; trans?: unknown } };
            // QQ 的接口在部分歌曲上把正文放在 trans 里（lrc 为空串），有 lrc 时仍以 lrc 为准。
            lrc = firstText(payload.data?.lrc) || firstText(payload.data?.trans);
        }
        if (!lrc.trim()) throw new Error('No lyric text');
        const lyrics = parseEnhancedLRC(lrc);
        const state: OnlineLyricsState = {
            lyricsSource: 'online',
            hasOnlineOverride: true,
            onlineOverrideLyrics: lyrics,
            matchedIsPureMusic: false,
        };
        lyricCache.set(cacheKey, state);
        return state;
    } catch (error) {
        console.warn(`[PublicSearch] ${platform} lyrics failed`, error);
        lyricCache.set(cacheKey, null);
        return null;
    }
};
