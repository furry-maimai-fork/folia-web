import { create } from 'zustand';

type ExternalPermissionState = {
    denied: boolean;
    deny: () => void;
};

export const useExternalPermissionStore = create<ExternalPermissionState>((set) => ({
    denied: false,
    deny: () => set({ denied: true }),
}));
