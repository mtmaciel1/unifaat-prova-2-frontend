import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const views = ['login', 'users', 'profile', 'photo', 'addresses', 'courses', 'enrollments', 'search', 'chat']

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    build: {
        outDir: '../public',
        emptyOutDir: true,
        watch: process.argv.includes('--watch') ? { chokidar: { usePolling: true, interval: 350 } } : null,
        rollupOptions: {
            input: Object.fromEntries(views.map((view) => [view, fileURLToPath(new URL(`./resources/${view}.html`, import.meta.url))])),
        },
    },
    server: {
        watch: { usePolling: true },
    },
})
