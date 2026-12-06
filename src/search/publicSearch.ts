import type { OnlineLyricsState, SongResult, UnifiedSong } from '../types';
import { parseEnhancedLRC } from '../utils/lyrics/parserCore';
import { withNeteaseSession } from './neteaseSession';

// src/search/publicSearch.ts
// 纯静态站没有自己的音乐后端：搜索结果来自第三方公开接口。
//   网易云：ncmapi（ncmapi.bixygames.com）搜索 / 歌词 / 取播放地址。
//    QQ、酷狗：初叶 Meting（musicapi.bixygames.com）搜索 / 歌词 / 取播放地址。
// 网易云走 ncmapi 而不是 Meting：Meting 的网易云取链 302 到 music.126.net，那个响应没有
// CORS 头，网页版的 <audio crossorigin> + WebAudio 放不出来；ncmapi 返回的 CDN 地址带
// Access-Control-Allow-Origin，能直接播。
// 这些地址随时可能限流、改字段或下线；失败时搜索页显示空结果，播放给一条失败提示。

export type PublicPlatform = 'netease' | 'qq' | 'kugou';

export const PUBLIC_PLATFORMS: readonly PublicPlatform[] = ['netease', 'qq', 'kugou'];

const NCM = 'https://ncmapi.bixygames.com';
const METING = 'https://musicapi.bixygames.com/api';

/** Meting 的 server 名（网易云不走这里）。 */
const METING_SERVER: Record<Exclude<PublicPlatform, 'netease'>, string> = {
    qq: 'tencent',
    kugou: 'kugou',
};

const metingUrl = (platform: Exclude<PublicPlatform, 'netease'>, type: 'search' | 'lrc' | 'url', id: string): string => (
    `${METING}?server=${METING_SERVER[platform]}&type=${type}&id=${encodeURIComponent(id)}`
);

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

type NcmArtist = { id?: unknown; name?: unknown };

type NcmSearchSong = {
    id?: unknown;
    name?: unknown;
    artists?: NcmArtist[];
    album?: { id?: unknown; name?: unknown };
    duration?: unknown;
};

type NcmSongDetail = {
    id?: unknown;
    name?: unknown;
    ar?: NcmArtist[];
    al?: { id?: unknown; name?: unknown; picUrl?: unknown };
    dt?: unknown;
};

const songFromNetease = (item: NcmSearchSong, detail?: NcmSongDetail): UnifiedSong => {
    const id = String(item.id ?? detail?.id ?? '');
    const artists = (detail?.ar ?? item.artists ?? [])
        .map((artist, index) => ({ id: `public-artist-${String(artist.id ?? index)}`, name: firstText(artist.name) }))
        .filter(artist => artist.name);
    return {
        id,
        name: firstText(item.name ?? detail?.name),
        artists,
        album: {
            id: String(detail?.al?.id ?? item.album?.id ?? ''),
            name: firstText(detail?.al?.name ?? item.album?.name),
            coverUrl: httpsUrl(detail?.al?.picUrl),
        },
        durationMs: Number(detail?.dt ?? item.duration) || 0,
        sourceRef: { kind: 'online', providerId: 'netease', mediaId: id },
        publicPlatform: 'netease',
    } as UnifiedSong;
};

/** The song id Meting names in its own `url` / `lrc` links (mid for QQ, hash for Kugou). */
const metingSongId = (item: PublicSearchItem): string => {
    for (const key of ['url', 'lrc']) {
        const raw = firstText(item[key]);
        if (!raw) continue;
        try {
            const id = new URL(raw).searchParams.get('id');
            if (id) return id;
        } catch {
            // Not a URL: the fallback below still names the row.
        }
    }
    return String(item.id ?? '');
};

const songFromMeting = (platform: Exclude<PublicPlatform, 'netease'>, item: PublicSearchItem): UnifiedSong => {
    const id = metingSongId(item);
    return {
        id,
        name: firstText(item.title ?? item.name),
        artists: artistsOf(item.author ?? item.artist),
        album: { id: '', name: firstText(item.album), coverUrl: httpsUrl(item.pic) },
        durationMs: parseDurationMs(item.duration ?? item.interval),
        sourceRef: { kind: 'online', providerId: platform, mediaId: id },
        publicPlatform: platform,
        publicLyricUrl: httpsUrl(item.lrc) ?? metingUrl(platform, 'lrc', id),
    } as UnifiedSong;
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

/** Covers and exact durations only exist on the detail route; one extra call per search. */
const fetchNeteaseDetails = async (ids: readonly string[]): Promise<Map<string, NcmSongDetail>> => {
    const details = new Map<string, NcmSongDetail>();
    if (ids.length === 0) return details;
    try {
        const response = await fetch(withNeteaseSession(`${NCM}/song/detail?ids=${ids.map(encodeURIComponent).join(',')}`));
        const payload = await parseJson(response) as { songs?: NcmSongDetail[] };
        for (const item of payload.songs ?? []) details.set(String(item.id ?? ''), item);
    } catch (error) {
        console.warn('[PublicSearch] netease song detail failed', error);
    }
    return details;
};

const searchNetease = async (query: string): Promise<UnifiedSong[]> => {
    const response = await fetch(withNeteaseSession(`${NCM}/search?keywords=${encodeURIComponent(query)}&limit=30`));
    const payload = await parseJson(response) as { result?: { songs?: NcmSearchSong[] } };
    const items = payload.result?.songs ?? [];
    const details = await fetchNeteaseDetails(items.map(item => String(item.id ?? '')).filter(Boolean));
    return items.map(item => songFromNetease(item, details.get(String(item.id ?? '')))).filter(song => song.name);
};

const searchMeting = async (platform: Exclude<PublicPlatform, 'netease'>, query: string): Promise<UnifiedSong[]> => {
    const response = await fetch(metingUrl(platform, 'search', query));
    const payload = await parseJson(response);
    return dataArray(payload).map(item => songFromMeting(platform, item)).filter(song => song.name);
};

/** Search one public platform; an unavailable aggregator answers an empty list. */
export const searchPublicSongs = async (platform: PublicPlatform, query: string): Promise<UnifiedSong[]> => {
    try {
        if (platform === 'netease') return await searchNetease(query);
        return await searchMeting(platform, query);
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
    publicLyricUrl?: string;
    albumCoverFallback?: string;
};

/** NetEase's audio URL is short-lived (about 20 minutes), so it is fetched per play. */
const resolveNeteaseAudioUrl = async (id: string): Promise<string | null> => {
    const response = await fetch(withNeteaseSession(`${NCM}/song/url?id=${encodeURIComponent(id)}&br=320000`));
    const payload = await parseJson(response) as { data?: Array<{ url?: unknown }> };
    return httpsUrl(payload.data?.[0]?.url) ?? null;
};

/** The playable address of a public-platform song; null where the aggregator has none. */
export const resolvePublicAudioUrl = async (song: SongResult): Promise<string | null> => {
    const meta = publicSongOf(song);
    const platform = meta.publicPlatform;
    if (!platform) return null;
    const mediaId = String(song.sourceRef?.kind === 'online' ? song.sourceRef.mediaId : song.id);
    if (platform === 'netease') {
        try {
            return await resolveNeteaseAudioUrl(mediaId);
        } catch (error) {
            console.warn(`[PublicSearch] ${platform} audio URL failed`, error);
            return null;
        }
    }
    // Meting answers a 302 to the platform's CDN (QQ / Kugou send CORS headers).
    return mediaId ? metingUrl(platform, 'url', mediaId) : null;
};

const lyricCache = new Map<string, OnlineLyricsState | null>();

const loadNeteaseLyrics = async (id: string): Promise<{ lrc: string; translation: string }> => {
    const response = await fetch(withNeteaseSession(`${NCM}/lyric?id=${encodeURIComponent(id)}`));
    const payload = await parseJson(response) as { lrc?: { lyric?: unknown }; tlyric?: { lyric?: unknown } };
    return { lrc: firstText(payload.lrc?.lyric), translation: firstText(payload.tlyric?.lyric) };
};

/** The public platform's lyrics as an online override, so the app shows them without any provider. */
export const loadPublicLyricsState = async (song: SongResult): Promise<OnlineLyricsState | null> => {
    const meta = publicSongOf(song);
    const platform = meta.publicPlatform;
    if (!platform) return null;
    const mediaId = String(song.sourceRef?.kind === 'online' ? song.sourceRef.mediaId : song.id);
    const cacheKey = `${platform}:${mediaId}`;
    if (lyricCache.has(cacheKey)) return lyricCache.get(cacheKey) ?? null;
    try {
        let lrc = '';
        let translation = '';
        if (platform === 'netease') {
            ({ lrc, translation } = await loadNeteaseLyrics(mediaId));
        } else {
            if (!meta.publicLyricUrl) throw new Error('Meting lyric URL missing');
            const response = await fetch(meta.publicLyricUrl);
            lrc = await response.text();
        }
        if (!lrc.trim()) throw new Error('No lyric text');
        const lyrics = parseEnhancedLRC(lrc, translation);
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
