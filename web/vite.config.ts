import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // `npm run build:demo` -> satu file HTML mandiri (mode mock) untuk dibagikan/preview
  const singleFile = mode === 'demo'

  return {
    // VITE_BASE: subpath saat di-deploy (mis. GitHub Pages: /nama-repo/)
    base: env.VITE_BASE || '/',
    plugins: [react(), tailwindcss(), ...(singleFile ? [viteSingleFile()] : [])],
    resolve: {
      alias: { '@': path.resolve(__dirname, './src') },
    },
    server: {
      port: 5173,
      // Proxy opsional: arahkan /api ke backend saat development agar bebas CORS.
      proxy: env.VITE_DEV_PROXY_TARGET
        ? {
            '/api': {
              target: env.VITE_DEV_PROXY_TARGET,
              changeOrigin: true,
            },
          }
        : undefined,
    },
  }
})
