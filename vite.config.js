import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// `npm run dev --host` (without `--`) hands the flag to npm, not to vite. npm keeps it in
// npm_config_host, so read it here: "true" for a bare --host, otherwise the address given.
const npmHost = process.env.npm_config_host
const host = npmHost === 'true' ? true : npmHost || undefined

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the game from /eu-humano/jogo/, next to the project page in site/
  base: process.env.GITHUB_ACTIONS ? '/eu-humano/jogo/' : '/',
  server: { host },
  plugins: [vue(), vueDevTools(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
