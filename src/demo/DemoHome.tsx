import React, { useCallback, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Grid3DSlider, type Grid3DSliderItem } from '../library/suites/grid/home/Grid3DSlider';
import type { LocalSong, SongResult, Theme } from '../types';
import type { LocalLibraryDisplayCatalog } from '../services/playbackAdapters';
import { useSearchNavigationStore } from '../stores/useSearchNavigationStore';
import { DEMO_SONGS } from './demoLibrary';

// src/demo/DemoHome.tsx
// 纯静态示例站的首页：只给一页「推荐」，卡片就是内置曲目；搜索框默认搜内置曲库，
// 结果页可以切到其它已注册的在线平台。

type DemoHomeProps = {
    theme: Theme;
    isDaylight: boolean;
    currentTrack?: SongResult | null;
    onPlaySong: (song: SongResult, queue?: SongResult[]) => void;
    onSearchCommitted: (query: string, source: 'demo') => void;
    localSongs: LocalSong[];
    localLibraryCatalog?: LocalLibraryDisplayCatalog;
};

const DemoHome: React.FC<DemoHomeProps> = ({
    theme,
    isDaylight,
    currentTrack,
    onPlaySong,
    onSearchCommitted,
    localSongs,
    localLibraryCatalog,
}) => {
    const { t } = useTranslation();
    const submitSearch = useSearchNavigationStore(state => state.submitSearch);
    const [query, setQuery] = useState('');
    const [focusedIndex, setFocusedIndex] = useState(0);

    const items = useMemo<Grid3DSliderItem[]>(() => DEMO_SONGS.map((song, index) => ({
        id: song.id,
        name: song.name,
        coverUrl: song.album.coverUrl,
        description: `${song.artists.map(artist => artist.name).join(', ')} · ${song.album.name}`,
        type: 'song',
        trackCount: index + 1,
    })), []);

    const runSearch = useCallback(async (event: React.FormEvent) => {
        event.preventDefault();
        const trimmed = query.trim();
        if (!trimmed) return;
        const didSearch = await submitSearch({
            query: trimmed,
            sourceTab: 'demo',
            deps: {
                localSongs,
                localLibraryCatalog,
                t: (key, fallback) => t(key, fallback ?? ''),
            },
        });
        if (didSearch) onSearchCommitted(trimmed, 'demo');
    }, [localLibraryCatalog, localSongs, onSearchCommitted, query, submitSearch, t]);

    return (
        <div className="relative flex h-full w-full flex-col px-6 pb-4 pt-5 md:px-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="min-w-0">
                    <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                        {t('home.demoTitle')}
                    </h1>
                    <p className="mt-1 text-sm opacity-50" style={{ color: 'var(--text-primary)' }}>
                        {t('home.demoSubtitle')}
                    </p>
                </div>
                <form onSubmit={runSearch} className="relative w-full md:w-80">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-40" />
                    <input
                        type="search"
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                        placeholder={t('home.demoSearchPlaceholder')}
                        className="w-full rounded-full border border-white/10 bg-white/5 py-2 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-current placeholder:opacity-40 focus:border-white/25 focus:bg-white/10"
                        style={{ color: 'var(--text-primary)' }}
                    />
                </form>
            </div>

            <div className="min-h-0 flex-1 pt-4">
                <Grid3DSlider
                    items={items}
                    focusedIndex={focusedIndex}
                    onFocusedIndexChange={setFocusedIndex}
                    onSelect={(_item, index) => {
                        const song = DEMO_SONGS[index];
                        if (song) onPlaySong(song, DEMO_SONGS);
                    }}
                    isDaylight={isDaylight}
                    hasFloatingPlayer={Boolean(currentTrack)}
                />
            </div>

            <p className="pt-2 text-center text-[11px] leading-4 opacity-30" style={{ color: 'var(--text-primary)' }}>
                {t('home.demoFooter')}
            </p>
        </div>
    );
};

export default DemoHome;
