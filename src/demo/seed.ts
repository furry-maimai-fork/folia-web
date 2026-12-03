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
import { useLatticeSettingsStore } from '../stores/useLatticeSettingsStore';
import { createFoliaPlaylist, getFoliaPlaylists } from '../services/foliaPlaylist/foliaPlaylistService';
import { useFoliaPlaylistsStore } from '../stores/useFoliaPlaylistsStore';
import { useSearchNavigationStore } from '../stores/useSearchNavigationStore';
import { useLibrarySuiteStore } from '../library/core/suite/useLibrarySuiteStore';
import { useHomeLayoutSettingsStore } from '../stores/useHomeLayoutSettingsStore';
import { useDesktopSettingsStore } from '../stores/useDesktopSettingsStore';
import { readStoredString, setStoredString } from '../stores/storagePrimitives';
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

/** 把内置曲目放进一张「推荐」歌单：资料库首页的 Folia 页签里就能看见，不改首页结构。 */
const ensureRecommendedPlaylist = async () => {
    try {
        // 只读歌单本身，不做会去读整份本地曲库的修复摘要；首屏要等它。
        const playlists = await getFoliaPlaylists();
        if (playlists.some(playlist => playlist.name === '推荐' && !playlist.isFavorite)) return;
        await createFoliaPlaylist('推荐', DEMO_SONGS);
        await useFoliaPlaylistsStore.getState().refresh();
    } catch (error) {
        console.warn('[Demo] Failed to seed the recommended playlist', error);
    }
};

export const seedDemoPlayback = async (): Promise<void> => {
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

    // 这个精简版第一次打开时把内置模组总开关打开；之后尊重用户自己关掉的选择。
    try {
        if (readStoredString('folia_web_mods_autoload_v1') === null) {
            setStoredString('folia_web_mods_autoload_v1', '1');
            useDesktopSettingsStore.getState().handleToggleModSystem(true);
        }
    } catch {
        // 存储不可用：运行时按默认值加载。
    }

    // 纯静态站没有在线账户：资料库首页去掉在线音源入口，只保留 Folia 与本地。
    try {
        const homeLayout = useHomeLayoutSettingsStore.getState();
        homeLayout.handleToggleHomeTabPlaylist(false);
        homeLayout.handleToggleHomeTabRadio(false);
        homeLayout.handleToggleHomeTabAlbums(false);
        homeLayout.handleToggleHomeTabExplore(false);
        if (['playlist', 'radio', 'albums', 'explore'].includes(useSearchNavigationStore.getState().homeViewTab)) {
            useSearchNavigationStore.getState().setHomeViewTab('folia');
        }
    } catch {
        // 隐藏在线入口失败也不影响其它内容。
    }

    // 打开后先看到内置曲库：资料库停在 Folia 页签（网格与 Bravais 都支持），没有记录时才设置。
    try {
        if (localStorage.getItem('library_suite') === null) {
            useLibrarySuiteStore.getState().setSuite('grid');
        }
        if (localStorage.getItem('last_home_view_tab') === null) {
            localStorage.setItem('last_home_view_tab', 'folia');
            useSearchNavigationStore.setState({ homeViewTab: 'folia' });
        }
    } catch {
        // Storage unavailable: the default tab still shows the library.
    }

    const first = DEMO_SONGS[0];
    if (!first) return;
    setPlayQueue(DEMO_SONGS);
    makeSongCurrent(first);
    setAudioSrc(demoAudioUrlOf(first));
    // The store keeps seconds; the track data carries milliseconds.
    setDuration(first.durationMs / 1000);
    setCachedCoverUrl(first.album.coverUrl ?? null);
    setLyricsState(demoLyricsOf(first));

    await ensureRecommendedPlaylist();
};
