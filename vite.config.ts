import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // No GitHub Pages o site fica em hudsonthiago.github.io/pokeSearch/ (build e yarn preview);
  // só o servidor de desenvolvimento roda na raiz.
  base: command === 'serve' && !isPreview ? '/' : '/pokeSearch/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
}))
