/// <reference types="vite/client" />
import { resolve } from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Construction de la page de démonstration (src/main.tsx → src/App.tsx), en application web
 * classique, et non en bibliothèque comme vite.config.ts. Résultat dans dist-demo/, servi en
 * ligne sur https://tablelib.stephanebazze.fr.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  publicDir: false,
  build: {
    outDir: 'dist-demo',
    emptyOutDir: true,
  },
});
