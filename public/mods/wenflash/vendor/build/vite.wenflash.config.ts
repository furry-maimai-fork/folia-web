import { defineConfig } from 'vite';

// 只给文闪引擎打包：单文件 ESM，pixi/pretext 全部内联，供 Folia 模组 vendor 使用。
export default defineConfig({
    publicDir: false,
    build: {
        lib: {
            entry: 'src/wenflashEngineEntry.ts',
            formats: ['es'],
            fileName: () => 'wenflash-engine.mjs',
        },
        outDir: 'dist-wenflash',
        emptyOutDir: true,
        target: 'chrome120',
        minify: 'esbuild',
        sourcemap: false,
        assetsInlineLimit: 0,
        rollupOptions: {
            output: { inlineDynamicImports: true },
        },
    },
});
