import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// "Last updated" shown in the footer and on About: the date of the last commit that changed
// what readers read. Uncommitted edits to those files count as today; without git, the build date is used.
const readerFacing = ['src/content', 'src/data', 'src/i18n', 'content/editorial']
function contentUpdated() {
  const today = new Date().toISOString().slice(0, 10)
  try {
    const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
    if (git('status', '--porcelain', '--', ...readerFacing)) return today
    const date = git('log', '-1', '--format=%cs', '--', ...readerFacing)
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today
  } catch {
    return today
  }
}

export default defineConfig({
  define: {
    __CONTENT_UPDATED__: JSON.stringify(contentUpdated()),
    __RESOURCE_IMPORT_ENABLED__: JSON.stringify(process.env.VCS_REUSE_AUTHORIZED !== 'false'),
  },
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwind()],
  server: {
    proxy: {
      '^/\\.netlify/functions/cheat-sheet(?:\\?|$)': {
        target: 'https://someone-animal-liberation.netlify.app',
        changeOrigin: true,
      },
    },
  },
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
