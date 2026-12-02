import { makeSongCurrent } from '../components/app/playback/currentSong';
import {
    setAudioSrc,
    setCachedCoverUrl,
    setDuration,
    setLyricsState,
    setPlayQueue,
} from '../stores/usePlaybackStore';
import { useSettingsModalStore } from '../stores/useSettingsModalStore';
import { usePlaybackEntryViewStore } from '../stores/usePlaybackEntryViewStore';
import { useLibrarySuiteStore } from '../library/core/suite/useLibrarySuiteStore';
import { useLatticeSettingsStore } from '../stores/useLatticeSettingsStore';
import { DEMO_SONGS, demoAudioUrlOf, demoLyricsOf } from './demoLibrary';

// src/demo/seed.ts
// 启动时的内置曲库播种：把示例歌曲放进播放队列，并把首次打开的引导页标记为已看过。
// 启动视图、播放落点与墙面形态都保持 Folia 自己的默认值，不在这里强制。
// 在 bootstrap.tsx 的首次 render 之前调用。

const writeStorage = (key: string, value: string) => {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn('[Demo] Failed to write startup preference', key, error);
    }
};

/** 上一版演示站强制写过的三个键：从那一版访问过的人，这一次回到默认首页与海报墙。 */
const FORCED_STARTUP_KEYS = ['open_player_on_launch', 'playback_entry_view', 'lattice_wall_form'] as const;
const DEFAULT_HOME_MIGRATION_KEY = 'folia_demo_home_defaults_v2';

const migrateForcedStartupDefaults = () => {
    try {
        if (localStorage.getItem(DEFAULT_HOME_MIGRATION_KEY) === '1') return;
        FORCED_STARTUP_KEYS.forEach(key => localStorage.removeItem(key));
        localStorage.setItem(DEFAULT_HOME_MIGRATION_KEY, '1');
    } catch {
        return;
    }
    usePlaybackEntryViewStore.setState({ playbackEntryView: 'player' });
    useLatticeSettingsStore.setState({ latticeWallForm: 'poster' });
};

export const seedDemoPlayback = (): void => {
    if (typeof window === 'undefined') return;

    migrateForcedStartupDefaults();

    // 首次引导（版本说明、资料库界面、播放落点）不再打断演示；用户之后仍可在设置里打开。
    writeStorage('playback_entry_view_chosen', 'true');
    writeStorage('library_suite_prompt_seen', 'true');
    writeStorage('folia_last_seen_guide_version', __APP_VERSION__);
    writeStorage('folia_last_seen_ponder_onboarding_version', __APP_VERSION__);

    useSettingsModalStore.setState({ lastSeenGuideVersion: __APP_VERSION__ });
    // 只把两页引导标记为已看过，不改播放落点（默认仍是 Folia 自己的设置）。
    usePlaybackEntryViewStore.setState({
        hasChosenPlaybackEntryView: true,
        hasSeenLibrarySuitePrompt: true,
        isPlaybackEntryViewPromptOpen: false,
    });
    // 首页只有网格 suite 里的「推荐」；默认 suite 是 Bravais，这里固定成 grid。
    useLibrarySuiteStore.getState().setSuite('grid');

    const first = DEMO_SONGS[0];
    if (!first) return;
    setPlayQueue(DEMO_SONGS);
    makeSongCurrent(first);
    setAudioSrc(demoAudioUrlOf(first));
    // The store keeps seconds; the track data carries milliseconds.
    setDuration(first.durationMs / 1000);
    setCachedCoverUrl(first.album.coverUrl ?? null);
    setLyricsState(demoLyricsOf(first));
};
