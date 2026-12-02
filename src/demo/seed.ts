import { makeSongCurrent } from '../components/app/playback/currentSong';
import {
    setAudioSrc,
    setCachedCoverUrl,
    setDuration,
    setLyricsState,
    setPlayQueue,
} from '../stores/usePlaybackStore';
import { useLatticeSettingsStore } from '../stores/useLatticeSettingsStore';
import { usePlaybackEntryViewStore } from '../stores/usePlaybackEntryViewStore';
import { useSettingsModalStore } from '../stores/useSettingsModalStore';
import { DEMO_SONGS, demoAudioUrlOf, demoLyricsOf } from './demoLibrary';

// src/demo/seed.ts
// 启动时的内置曲库播种：把示例歌曲放进播放队列，并把首次打开的引导（版本更新、资料库界面、
// 播放落点）与墙面形态一次性定好，让应用直接落在电台墙。
// 在 bootstrap.tsx 的首次 render 之前调用，启动视图与引导判断读到的就是这里写的值。

const readStorage = (key: string): string | null => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

const writeStorage = (key: string, value: string) => {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn('[Demo] Failed to write startup preference', key, error);
    }
};

export const seedDemoPlayback = (): void => {
    if (typeof window === 'undefined') return;

    // 首次打开才写默认落点：之后用户在设置里改过的海报墙 / 播放页，刷新后保持。
    const hadEntryView = readStorage('playback_entry_view') !== null;
    const hadWallForm = readStorage('lattice_wall_form') !== null;
    writeStorage('open_player_on_launch', 'true');
    if (!hadEntryView) writeStorage('playback_entry_view', 'lattice');
    if (!hadWallForm) writeStorage('lattice_wall_form', 'radio');
    // 引导问过就不再问；版本说明与 Ponder 直接标记为当前版本已读。
    writeStorage('playback_entry_view_chosen', 'true');
    writeStorage('library_suite_prompt_seen', 'true');
    writeStorage('folia_last_seen_guide_version', __APP_VERSION__);
    writeStorage('folia_last_seen_ponder_onboarding_version', __APP_VERSION__);

    usePlaybackEntryViewStore.setState({
        playbackEntryView: hadEntryView ? usePlaybackEntryViewStore.getState().playbackEntryView : 'lattice',
        hasChosenPlaybackEntryView: true,
        hasSeenLibrarySuitePrompt: true,
        isPlaybackEntryViewPromptOpen: false,
    });
    useSettingsModalStore.setState({ lastSeenGuideVersion: __APP_VERSION__ });
    if (!hadWallForm) {
        useLatticeSettingsStore.getState().handleSetLatticeWallForm('radio');
    }

    const first = DEMO_SONGS[0];
    if (!first) return;
    setPlayQueue(DEMO_SONGS);
    // The only writer allowed to make a song current (D310). It also marks the song as asked for, which
    // keeps the stored last session from replacing the bundled queue on a later visit.
    makeSongCurrent(first);
    setAudioSrc(demoAudioUrlOf(first));
    // The store keeps seconds; the track data carries milliseconds.
    setDuration(first.durationMs / 1000);
    setCachedCoverUrl(first.album.coverUrl ?? null);
    setLyricsState(demoLyricsOf(first));

    console.log('[Demo] Seeded the bundled tracks:', DEMO_SONGS.map(song => song.name).join(' / '));
};
