import { useEffect } from 'react';
import { useAppViewStore } from '../stores/useAppViewStore';
import { setToyImmersive } from '../services/toySdk';

// src/hooks/useToyImmersiveStage.ts
// Entering the lyrics/visualizer stage (the `player` view) asks the B站 Toy container for its
// immersive full-screen mode, and leaving the stage restores the normal container. Outside the Toy
// app `window.toy` is absent, so this changes nothing.

export const useToyImmersiveStage = (): void => {
    const view = useAppViewStore(state => state.view);

    useEffect(() => {
        if (view !== 'player') return;
        void setToyImmersive(true);
        return () => {
            void setToyImmersive(false);
        };
    }, [view]);
};
