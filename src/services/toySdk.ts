// src/services/toySdk.ts
// The B站 Toy container bridge. Inside the Toy app the platform's JS SDK (toy-sdk.js) exposes
// `window.toy`; its `setContainerMode({ immersive })` is the full-screen (沉浸式) container mode.
// The SDK is only injected into the Toy build (see vite.config.ts), and it refuses container calls
// outside the B站 App, so every call here is a no-op in a plain browser.

type ToyContainerMode = {
    orientation?: 'portrait' | 'landscape' | 'auto';
    immersive?: boolean;
};

type ToySdk = {
    isSupport?(ability: string): Promise<boolean>;
    setContainerMode?(mode: ToyContainerMode): Promise<void>;
};

const toySdk = (): ToySdk | null => {
    if (typeof window === 'undefined') return null;
    const toy = (window as Window & { toy?: ToySdk }).toy;
    return toy && typeof toy.setContainerMode === 'function' ? toy : null;
};

/** Whether the Toy container can switch to its immersive (full-screen) mode here. */
export const canUseToyImmersive = async (): Promise<boolean> => {
    const toy = toySdk();
    if (!toy?.setContainerMode) return false;
    try {
        return toy.isSupport ? await toy.isSupport('setContainerMode') : true;
    } catch (error) {
        console.warn('[ToySdk] the container ability check failed', error);
        return false;
    }
};

/** Enter or leave the Toy app's immersive container mode; resolves whether the call was made. */
export const setToyImmersive = async (immersive: boolean): Promise<boolean> => {
    const toy = toySdk();
    if (!toy?.setContainerMode) return false;
    try {
        if (toy.isSupport && !(await toy.isSupport('setContainerMode'))) return false;
        await toy.setContainerMode({ immersive });
        return true;
    } catch (error) {
        console.warn('[ToySdk] could not change the container mode', error);
        return false;
    }
};
