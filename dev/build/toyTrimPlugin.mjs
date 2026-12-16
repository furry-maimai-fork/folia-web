import fs from 'node:fs';
import path from 'node:path';

// Toy excludes the clockwork renderer and bundled language engines, using the existing ICU fallback.
const ICU_FALLBACK_MODULE = `
export const loadIcuFolia = () => Promise.resolve(false);
export const isIcuFoliaReady = () => false;
export const resetIcuFoliaForTests = () => {};
export const segmentIcuFolia = () => null;
export const applyAutoWordSegmentation = lyrics => lyrics;
`;

// Toy has no external API and no search: the public QQ/Kugou adapter (Meting) is replaced by an empty module.
const PUBLIC_SEARCH_STUB = `
export type PublicPlatform = 'qq' | 'kugou';
export const PUBLIC_PLATFORMS: readonly PublicPlatform[] = [];
export const isPublicPlatform = (value: unknown): value is PublicPlatform => false;
export const isPublicSong = (song: unknown): boolean => false;
export const searchPublicSongs = async (): Promise<never[]> => [];
export const searchPublicSongsCached = async (): Promise<never[]> => [];
export const resolvePublicAudioUrl = async (): Promise<null> => null;
export const loadPublicLyricsState = async (): Promise<null> => null;
`;

const SEARCH_COMMANDS_STUB = `
import type { CommandPaletteCommand } from '../types';
export const searchCommands: CommandPaletteCommand[] = [];
export const buildProviderSearchCommands = (providerIds: readonly string[]): CommandPaletteCommand[] => [];
`;

const AMLL_PROVIDER_STUB = `
export function clearAmllDbLyricsCache(): void {}
export function getAmllDbMusicIds(platform: string, song: { qqMid?: string; id: string }): string[] {
    const ids = platform === 'qq' ? [song.qqMid, song.id] : [song.id];
    return ids.filter((id, index): id is string => Boolean(id) && ids.indexOf(id) === index);
}
export async function fetchAmllDbLyrics(): Promise<null> { return null; }
export async function searchAmllDbSongs(): Promise<null> { return null; }
`;

const AI_TEXT_STUB = `
export const AI_PROVIDER_PRESETS = [];
export const inferAiProviderFromUrl = () => 'custom';
export const modelAlwaysThinks = () => false;
export const resolveAiConnection = () => ({ adapterId: 'custom', apiUrl: '', model: '', apiKey: '' });
export const resolveAiProviderPreset = () => null;
export const retiredModelHint = () => null;
export const isMissingAiApiKeyError = () => true;
export const generateThemeFromLyrics = async () => { throw new Error('AI is disabled in this build'); };
export const generateObsThemeFromLyrics = async () => { throw new Error('AI is disabled in this build'); };
export const isLyricSegmentationAiAvailable = () => false;
export const requestLyricSegmentation = async () => { throw new Error('AI is disabled in this build'); };
export const canListAiModels = () => false;
export const fetchAiModels = async () => ({ models: [], error: 'disabled' });
export const canRunAiConnectionTest = () => false;
export const runAiConnectionTest = async () => ({ ok: false, error: 'disabled' });
`;

const OPENAI_ENDPOINT_STUB = `
export const openAIEndpointOf = (rawUrl: unknown): string => '';
`;

const EMPTY_COMPONENT = 'export default function Empty() { return null; }';

export const toyTrimPlugin = (root) => {
    const file = relative => path.resolve(root, relative).replaceAll('\\', '/');
    const registry = file('src/components/visualizer/registry.tsx');
    const backgroundRegistry = file('src/components/visualizer/backgrounds/registry.tsx');
    const modes = file('src/types/visualizerModes.ts');
    const tuningRegistry = file('src/components/visualizer/tuningRegistry.ts');
    const icu = file('src/utils/lyrics/icuFolia/index.ts');
    const publicSearch = file('src/search/publicSearch.ts');
    const amllProvider = file('src/utils/lyrics/providers/amllDbProvider.ts');
    const aiText = file('src/services/aiText.ts');
    const openAIEndpoint = file('src/utils/openAIEndpoint.ts');
    const indexCss = file('src/index.css');
    const searchCommands = file('src/components/command-palette/commands/searchCommands.ts');
    const searchComponents = new Set([
        file('src/components/app/search/SearchWorkspace.tsx'),
        file('src/library/suites/bravais/BravaisSeamSearch.tsx'),
    ]);
    const ponderOverlays = new Set([
        file('src/components/ponder/PagePonderTouchButton.tsx'),
        file('src/components/ponder/PonderHintCapsule.tsx'),
    ]);

    let outDir = 'dist-toy';
    return {
        name: 'folia-toy-trim',
        enforce: 'pre',
        apply: 'build',
        configResolved(config) {
            outDir = config.build.outDir;
        },
        closeBundle() {
            const walk = (dir) => {
                for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                    const full = path.join(dir, entry.name);
                    if (entry.isDirectory()) walk(full);
                    else if (entry.name.endsWith('.js')) {
                        const text = fs.readFileSync(full, 'utf8');
                        let next = text.replaceAll('https://api.deepseek.com/chat/completions', '').replaceAll('https://cdn.jsdmirror.cn/', './missing/');
                        if (next !== text) fs.writeFileSync(full, next);
                    }
                }
            };
            const modsDir = path.resolve(root, outDir, 'mods');
            if (fs.existsSync(modsDir)) walk(modsDir);
        },
        transform(code, id) {
            const source = id.split('?')[0].replaceAll('\\', '/');
            if (source === registry) {
                const target = "'./*/entry.tsx'";
                if (!code.includes(target)) throw new Error('[Toy] Visualizer registry glob changed');
                return code.replace(target, "['./*/entry.tsx', '!./pendolo/entry.tsx']");
            }
            if (source === backgroundRegistry) {
                const target = "'./*/entry.tsx'";
                if (!code.includes(target)) throw new Error('[Toy] Background registry glob changed');
                return code.replace(target, "['./*/entry.tsx', '!./url/entry.tsx']");
            }
            if (source === modes) {
                const pendolo = /^[ \t]*'pendolo',\r?\n/m;
                if (!pendolo.test(code)) throw new Error('[Toy] Builtin visualizer list changed');
                const withoutPendolo = code.replace(pendolo, '');
                const url = /^[ \t]*'url',\r?\n/m;
                if (!url.test(withoutPendolo)) throw new Error('[Toy] Builtin background list changed');
                return withoutPendolo.replace(url, '');
            }
            if (source === tuningRegistry) {
                const target = "'./backgrounds/*/settings.ts'";
                if (!code.includes(target)) throw new Error('[Toy] Background settings glob changed');
                return code.replace(target, "['./backgrounds/*/settings.ts', '!./backgrounds/url/settings.ts']");
            }
            if (source === icu) return ICU_FALLBACK_MODULE;
            if (source === publicSearch) return PUBLIC_SEARCH_STUB;
            if (source === amllProvider) return AMLL_PROVIDER_STUB;
            if (source === aiText) return AI_TEXT_STUB;
            if (source === openAIEndpoint) return OPENAI_ENDPOINT_STUB;
            if (source === indexCss) return code.replace(/@font-face\s*\{[^}]*jsdmirror\.cn[^}]*\}/g, '');
            if (source === searchCommands) return SEARCH_COMMANDS_STUB;
            if (searchComponents.has(source)) return EMPTY_COMPONENT;
            if (ponderOverlays.has(source)) return 'export default function () { return null; }';
            return null;
        },
    };
};
