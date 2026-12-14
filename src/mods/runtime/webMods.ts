import type { ModRuntimeInfo } from '../types';
import { reconcileFoliumClients } from './clientLoader';
import { useModsStore } from '../useModsStore';
import { useDesktopSettingsStore } from '../../stores/useDesktopSettingsStore';
import { readStoredString, setStoredString } from '../../stores/storagePrimitives';
import { WEB_MOD_ENTRIES } from './webModEntries';

// src/mods/runtime/webMods.ts
// 纯静态站的模组：没有 Electron 桥，也没有安装 / 导入流程。页面里直接加载随站点一起发布的
// 模组客户端（public/mods/<id>/client.mjs），当成 builtin 层、默认全部启用。
// 只收「只注册歌词动画和背景」的模组；列表在 webModEntries.ts，由下载脚本从模组市集生成。

/** 单个内置模组的开关；没存过就是开。 */
export const WEB_MOD_ENABLED_KEY = 'folia_web_mods_enabled';

const readOverrides = (): Record<string, boolean> => {
    try {
        const raw = readStoredString(WEB_MOD_ENABLED_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        if (!parsed || typeof parsed !== 'object') return {};
        return Object.fromEntries(
            Object.entries(parsed as Record<string, unknown>)
                .filter(([, value]) => typeof value === 'boolean'),
        ) as Record<string, boolean>;
    } catch {
        return {};
    }
};

export const isWebModEnabled = (modId: string): boolean => readOverrides()[modId] !== false;

const toRuntimeInfo = (mod: (typeof WEB_MOD_ENTRIES)[number], enabled: boolean): ModRuntimeInfo => ({
    id: mod.id,
    name: mod.name,
    version: mod.version,
    author: mod.author,
    description: mod.description,
    permissions: [...mod.permissions],
    status: 'loaded',
    error: null,
    enabled,
    trustStale: false,
    signature: { status: 'builtin', reason: null, keyId: null, keyLabel: null, signedAt: null },
    devSource: false,
    experimental: [...mod.experimental],
    embedOrigins: [],
    folia: '>=0.8.0',
    hasMain: false,
    clientUrl: new URL(`${import.meta.env.BASE_URL}mods/${mod.id}/client.js`, document.baseURI).href,
    folium: 1,
    tier: 'builtin',
    kind: 'standard',
    contexts: null,
});

/** 全部内置模组的运行时信息；enabled 跟着各自的开关。 */
export const WEB_MOD_RUNTIME: ModRuntimeInfo[] = WEB_MOD_ENTRIES.map(entry => toRuntimeInfo(entry, isWebModEnabled(entry.id)));

/** 把当前开着的内置模组交给客户端加载器；关掉总开关时全部卸载。 */
export const applyWebMods = async (): Promise<boolean> => {
    if (window.electron?.mods) return false;
    try {
        const master = useDesktopSettingsStore.getState().modSystemEnabled;
        const mods = WEB_MOD_RUNTIME.map(mod => ({ ...mod, enabled: master && mod.enabled }));
        useModsStore.setState({ mods, bridgeAvailable: false });
        await reconcileFoliumClients(mods.filter(mod => mod.enabled), 'main', { parallel: true });
        return true;
    } catch (error) {
        console.warn('[WebMods] failed to apply the mod list', error);
        return false;
    }
};

/** 单个模组开关：存下来，再让运行时加载 / 卸载它。 */
export const setWebModEnabled = async (modId: string, enabled: boolean): Promise<boolean> => {
    try {
        setStoredString(WEB_MOD_ENABLED_KEY, JSON.stringify({ ...readOverrides(), [modId]: enabled }));
    } catch (error) {
        console.warn('[WebMods] could not store the switch', error);
        return false;
    }
    const mod = WEB_MOD_RUNTIME.find(candidate => candidate.id === modId);
    if (mod) mod.enabled = enabled;
    return applyWebMods();
};

/** 主窗口启动时调用：把内置模组交给客户端加载器，让动画 / 背景注册进应用。 */
export const initWebMods = async (): Promise<void> => {
    if (window.electron?.mods) return;
    await applyWebMods();
    const { VISUALIZER_REGISTRY } = await import('../../components/visualizer/registry');
    console.log(
        `[WebMods] ${WEB_MOD_RUNTIME.length} mods, ${VISUALIZER_REGISTRY.filter(entry => entry.mode.startsWith('mod:')).length} visualizer modes`,
    );
};
