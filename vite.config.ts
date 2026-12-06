import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Online (GitHub Pages) the site lives at /mui-record/. On your computer it stays at the top.
  base: command === 'build' ? '/mui-record/' : '/',
  build: {
    // Every page is built, not only the main one.
    rollupOptions: {
      input: {
        main: page('index.html'),
        practice: page('pages/practice/index.html'),
        schedule: page('pages/schedule/index.html'),
        booking: page('pages/booking/index.html'),
        library: page('pages/library/index.html'),
        dinner: page('pages/dinner/index.html'),
        returns: page('pages/returns/index.html'),
      },
    },
  },
}))
