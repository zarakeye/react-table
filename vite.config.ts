/// <reference types="vite/client" />
/// <reference types="vitest" />
import { resolve } from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import pkg from './package.json'

/**
 * Construction de la bibliothèque publiée sur npm : src/index.ts → dist/index.js (ESM) et ses
 * types dans dist/types. Les dépendances et peerDependencies ne sont pas embarquées : le projet
 * utilisateur les installe une seule fois, au lieu d'en recevoir une seconde copie dans le paquet.
 * La page de démonstration a sa propre configuration : vite.demo.config.ts.
 */
const externalPackages = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]
const isExternal = (id: string) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`))

export default defineConfig({
  plugins: [
    react(),
    dts({
      entryRoot: 'src',
      tsconfigPath: 'tsconfig.app.json',
      outDir: 'dist/types',
      include: ['src/index.ts', 'src/components/**/*.tsx'],
      exclude: ['src/**/*.test.tsx'],
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  publicDir: false,
  build: {
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: isExternal,
    },
    minify: 'esbuild',
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
})
