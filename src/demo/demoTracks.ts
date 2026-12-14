// src/demo/demoTracks.ts
// 内置示例曲目：真实录音（Josh Woodward，CC BY 4.0），音频与封面在 public/demo/，
// 歌词是真实歌词的增强 LRC。来源、许可与署名见仓库根目录 ATTRIBUTION.md。

export interface DemoTrack {
    id: string;
    title: string;
    artist: string;
    album: string;
    durationMs: number;
    lrc: string;
}

export const DEMO_TRACKS: readonly DemoTrack[] = [
    {
        id: "jw-swansong",
        title: "Swansong",
        artist: "Josh Woodward",
        album: "Breadcrumbs",
        durationMs: 121000,
        lrc: "",
    },
    {
        id: "jw-she-dreams-in-blue",
        title: "She Dreams in Blue",
        artist: "Josh Woodward",
        album: "Not Quite Connected",
        durationMs: 135000,
        lrc: "",
    },
    {
        id: "jw-im-letting-go",
        title: "I'm Letting Go",
        artist: "Josh Woodward",
        album: "The Simple Life",
        durationMs: 133000,
        lrc: "",
    },
    {
        id: "jw-california-lullabye",
        title: "California Lullabye",
        artist: "Josh Woodward",
        album: "The Beautiful Machine",
        durationMs: 140000,
        lrc: "",
    },
];
