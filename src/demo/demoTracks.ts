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
        lrc: "[00:05.93]I never thought I'd see the day\n[00:09.15]I thought that I had finally moved along\n[00:13.43]And I had let you go so long ago, so long\n[00:17.19]This is not, this is not where I belong\n[00:27.19]So I wait for this shallow itch to pass\n[00:35.67]And I wait, yeah I wait\n[00:41.35]Hey hey, I'm ok\n[00:45.45]I don't need this anyway, I'm fine\n[00:49.85]What's yours and mine\n[00:54.55]Oh oh, I don't know\n[00:57.29]What I was ever hoping I would find\n[01:02.01]But it's time for me to leave this all behind\n[01:16.59]I don't regret a single thing\n[01:19.41]I couldn't say it didn't feel alright\n[01:24.31]But I don't want to stay and I don't want to fight\n[01:29.95]All alone, with my foolish appetite\n[01:37.77]So I wait for this shallow itch to pass\n[01:46.45]And I wait, yeah I wait\n[01:52.25]Hey hey, I'm ok\n[01:56.45]I don't need this anyway, I'm fine\n",
    },
    {
        id: "jw-she-dreams-in-blue",
        title: "She Dreams in Blue",
        artist: "Josh Woodward",
        album: "Not Quite Connected",
        durationMs: 135000,
        lrc: "[00:06.57]The tiptoes on the bedroom floor\n[00:09.91]These quiet eyes are spinning in the dark\n[00:17.07]The secret wish that none will know\n[00:20.49]She keeps it locked up in her pale heart\n[00:28.91]Wait for it, it's tired and it's true\n[00:39.57]Wait for it, it's all she ever knew\n[00:52.41]She dreams in blue\n[01:08.11]Wait for it, it's all she ever knew\n[01:34.45]The background hum of city streets\n[01:37.49]And whispers from the neighbors intertwine\n[01:44.97]The distant glow of beacon lights are\n[01:48.31]Breaking through the cracks between the blinds\n[01:56.11]Wait for it, it's hiding out of view\n[02:07.07]Wait for it, it's all she ever knew\n",
    },
    {
        id: "jw-im-letting-go",
        title: "I'm Letting Go",
        artist: "Josh Woodward",
        album: "The Simple Life",
        durationMs: 133000,
        lrc: "[00:07.65]I've been sleeping with the lights on, buried in regrets\n[00:11.33]Breaking into sweats, naked as a falling leaf\n[00:16.87]It's a natural reaction, driven to distraction,\n[00:21.31]Clawing at the ghosts I'll never meet\n[00:26.35]Oh, I don't know, where they go\n[00:30.35]When they vanish in the corner of my eye\n[00:36.09]And I, don't know why, I don't know\n[00:39.91]If they stay below or rise up to the sky\n[00:46.65]But I'm letting go\n[00:50.91]I'm letting go\n[00:54.05]It's a history that never really grows\n[01:00.05]I'm letting go\n[01:03.37]I'm letting go\n[01:07.05]It's a silent wind that never really blows\n[01:12.49]I'm letting go\n[01:24.01]I'm a slave without a master, heading for disaster\n[01:28.41]Kicking up the dust in the middle of the road\n[01:33.57]I've been waiting on a free ride ticket\n[01:36.31]To a seaside thicket on the edge of Puget Sound\n[01:43.31]And there I'll sit, and I'll admit\n[01:46.39]That I was only just a guest inside my skin\n[01:52.91]And by the dawn, I'll be gone\n[01:56.49]And I won't be holding on to anything again\n",
    },
    {
        id: "jw-california-lullabye",
        title: "California Lullabye",
        artist: "Josh Woodward",
        album: "The Beautiful Machine",
        durationMs: 140000,
        lrc: "[00:07.95]The skies are cold and gray\n[00:11.49]The storm is on its way\n[00:16.93]The flat horizon, leafless trees, there's nothing far as you can see, out here\n[00:28.59]You shiver like a waif\n[00:33.47]Your snow boot soles are chafed\n[00:40.05]You left your heart in paradise, you left it all to roll the dice with me\n[00:48.99]And I will shake away the cloudy skies\n[00:55.09]With a California lullabye\n[00:59.87]And when you're frozen with desire\n[01:02.99]We'll put our toes up to the fire\n[01:05.59]And I will sing your cares away\n[01:13.55]The sand between my toes\n[01:18.45]Your hands beneath my clothes\n[01:24.15]The memories of golden days, where first we met, and parted ways so soon\n[01:35.57]But distance lost its fight\n[01:38.81]When you laid down at night\n[01:45.59]Without a map, you chose your heart, now we are one, but you're still far from home\n[01:53.41]So let me shake away the cloudy skies\n[02:00.33]With a California lullabye\n[02:05.45]And when you're frozen with desire\n[02:08.29]We'll put our toes up to the fire\n[02:11.09]And I will sing your cares away\n[02:13.81]And when you're frozen with desire\n",
    },
];
