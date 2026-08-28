import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiBase = env.VITE_API_URL || 'http://localhost:5000'

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: {
        '/api': {
          target: apiBase,
          changeOrigin: true,
        },
        '/auth': {
          target: apiBase,
          changeOrigin: true,
        },
        '/bookings': {
          target: apiBase,
          changeOrigin: true,
        },
        '/movers': {
          target: apiBase,
          changeOrigin: true,
        },
        '/inventory': {
          target: apiBase,
          changeOrigin: true,
        },
        '/messages': {
          target: apiBase,
          changeOrigin: true,
        },
        '/maps': {
          target: apiBase,
          changeOrigin: true,
        },
        '/analytics': {
          target: apiBase,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: mode === 'development',
      minify: 'terser',
      cssMinify: true,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router-dom')) {
              return 'vendor'
            }
            if (id.includes('node_modules/recharts')) {
              return 'ui'
            }
            if (id.includes('node_modules/leaflet') || id.includes('node_modules/react-leaflet')) {
              return 'maps'
            }
          },
        },
      },
    },
  }
})
