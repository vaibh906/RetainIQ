import { defineConfig } from 'vite'

// /api/predict in the browser goes to /predict on the local FastAPI server.
const proxy = {
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
    rewrite: path => path.replace(/^\/api/, '')
  }
}
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  server: { proxy },
  preview: { proxy },
  build: { outDir: 'build-local', sourcemap: false }
})
