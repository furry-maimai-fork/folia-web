import { create } from 'zustand';
import { getStoredBoolean, setStoredBoolean } from './storagePrimitives';

const UNLOCK_KEY = 'unlock_hidden_features';
const isWebBuild = typeof window !== 'undefined' && !window.electron && import.meta.env.MODE !== 'test';

type HiddenModeState = {
    unlocked: boolean;
    unlock: () => void;
};

export const useHiddenModeStore = create<HiddenModeState>((set) => ({
    unlocked: isWebBuild ? false : true,
    unlock: () => {
        if (isWebBuild) return;
        setStoredBoolean(UNLOCK_KEY, true);
        set({ unlocked: true });
    },
}));
