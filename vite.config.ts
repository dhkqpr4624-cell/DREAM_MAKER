// npm run build        -> dist/: the folder build, for shipping (itch.io, a website)
// npm run build:single -> dist-single/index.html: one file with everything
//                         inlined, which every check opens from disk
// Vitest reads the test block; Playwright has its own config.
import { defineConfig } from 'vitest/config';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  // Relative paths, so the build works from any folder, itch.io included.
  base: './',
  // Assets are imported in the code (new URL('../assets/x.png', import.meta.url)),
  // so Vite hashes them and the single file inlines them. A public folder would
  // not be inlined, so there is none.
  publicDir: false,
  plugins: mode === 'single' ? [viteSingleFile()] : [],
  // The game's page only: other pages in the project (one-shots in prototypes/)
  // are not scanned for packages.
  optimizeDeps: { entries: ['index.html'] },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    emptyOutDir: true,
    // School Chromebooks and iPads that no longer get new browsers.
    target: ['chrome98', 'edge98', 'firefox100', 'safari15.4'],
    chunkSizeWarningLimit: 700,
    // The folder build comes in three parts that load side by side: the library, the written content
    // (questions and stories) and the game. After an update a browser fetches only the part that changed.
    ...(mode === 'single' ? {} : { rolldownOptions: { output: { manualChunks: (id: string) => (id.includes('node_modules') ? 'vendor' : /src[\\/]data[\\/].*\.json$/.test(id) ? 'content' : undefined) } } }),
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
}));
