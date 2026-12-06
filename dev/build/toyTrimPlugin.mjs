import path from 'node:path';

// Toy excludes the clockwork renderer and bundled language engines, using the existing ICU fallback.
const ICU_FALLBACK_MODULE = `
export const loadIcuFolia = () => Promise.resolve(false);
export const isIcuFoliaReady = () => false;
export const resetIcuFoliaForTests = () => {};
export const segmentIcuFolia = () => null;
export const applyAutoWordSegmentation = lyrics => lyrics;
`;

export const toyTrimPlugin = (root) => {
    const file = relative => path.resolve(root, relative).replaceAll('\\', '/');
    const registry = file('src/components/visualizer/registry.tsx');
    const modes = file('src/types/visualizerModes.ts');
    const icu = file('src/utils/lyrics/icuFolia/index.ts');
    const ponderOverlays = new Set([
        file('src/components/ponder/PagePonderTouchButton.tsx'),
        file('src/components/ponder/PonderHintCapsule.tsx'),
    ]);

    return {
        name: 'folia-toy-trim',
        enforce: 'pre',
        apply: 'build',
        transform(code, id) {
            const source = id.split('?')[0].replaceAll('\\', '/');
            if (source === registry) {
                const target = "'./*/entry.tsx'";
                if (!code.includes(target)) throw new Error('[Toy] Visualizer registry glob changed');
                return code.replace(target, "['./*/entry.tsx', '!./pendolo/entry.tsx']");
            }
            if (source === modes) {
                const target = /^[ \t]*'pendolo',\r?\n/m;
                if (!target.test(code)) throw new Error('[Toy] Builtin visualizer list changed');
                return code.replace(target, '');
            }
            if (source === icu) return ICU_FALLBACK_MODULE;
            if (ponderOverlays.has(source)) return 'export default function () { return null; }';
            return null;
        },
    };
};
