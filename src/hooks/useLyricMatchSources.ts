import { useMemo } from 'react';
import type { LyricProviderSource } from '../types';
import { useCrossSourceParticipants } from './useCrossSourceParticipants';
import { PUBLIC_PLATFORMS } from '../search/publicSearch';

// src/hooks/useLyricMatchSources.ts
// The lyric sources on offer now: the tabs of the match dialogs and the choices of the priority
// setting. Cross-source rules still decide which registered sources take part; the public API
// platforms are added on top because this static site reaches them without a provider.
const PREFERRED_ORDER: readonly LyricProviderSource[] = ['netease', 'qq', 'kugou', 'amll'];

export const useLyricMatchSources = (): LyricProviderSource[] => {
    const ready = useCrossSourceParticipants('lyrics').ready;
    return useMemo(() => {
        const offered = new Set<LyricProviderSource>(ready);
        PUBLIC_PLATFORMS.forEach(platform => offered.add(platform));
        const ordered = PREFERRED_ORDER.filter(source => offered.has(source));
        const rest = [...offered].filter(source => !PREFERRED_ORDER.includes(source));
        return [...ordered, ...rest];
    }, [ready]);
};
