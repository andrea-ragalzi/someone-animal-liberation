import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwind()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'editorial', test: /\/src\/content\/.*\.md\?raw$/ },
            { name: 'act-data', test: /\/src\/(data\/(act\/|actGuide\.ts)|i18n\/act\.ts)/ },
          ],
        },
      },
    },
  },
})
