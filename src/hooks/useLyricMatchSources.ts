import { useMemo } from 'react';
import type { LyricProviderSource } from '../types';
import type { CrossSourceRoute } from '../services/onlineMusic/crossSource';
import { useCrossSourceParticipants } from './useCrossSourceParticipants';
import { PUBLIC_PLATFORMS } from '../search/publicSearch';

// src/hooks/useLyricMatchSources.ts
// The lyric sources on offer now: the tabs of the match dialogs and the choices of the priority
// setting. Which ones take part is crossSource.ts's rule: a source whose platform is not there is
// left out, and one that needs an account comes and goes with that account's sign-in. With them,
// how each is answered: by its platform's source or by the anonymous fallback (marked 「匿名」).
export interface LyricMatchSources {
    sources: LyricProviderSource[];
    routes: Record<string, CrossSourceRoute>;
}

const PREFERRED_ORDER: readonly LyricProviderSource[] = ['netease', 'qq', 'kugou', 'amll'];

export const useLyricMatchSources = (): LyricMatchSources => {
    const { ready, routes } = useCrossSourceParticipants('lyrics');
    return useMemo(() => {
        const offered = new Set<LyricProviderSource>(ready);
        if (typeof window !== 'undefined' && !window.electron && import.meta.env.MODE !== 'test') offered.delete('amll');
        PUBLIC_PLATFORMS.forEach(platform => offered.add(platform));
        const ordered = PREFERRED_ORDER.filter(source => offered.has(source));
        const rest = [...offered].filter(source => !PREFERRED_ORDER.includes(source));
        return { sources: [...ordered, ...rest], routes };
    }, [ready, routes]);
};
