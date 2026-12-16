import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget = env.VITE_PHP_BACKEND_URL || 'http://127.0.0.1/smartcart_backend'
  const mlTarget = env.VITE_ML_SERVICE_URL || 'http://127.0.0.1:8000'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: true,
      port: 5173,
      strictPort: false,
      allowedHosts: true,
      proxy: {
        '/smartcart_backend': {
          target: 'http://localhost:80',
          changeOrigin: true,
        },
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
        '/uploads': {
          target: backendTarget,
          changeOrigin: true,
        },
        '/ml': {
          target: mlTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ml/, ''),
        },
      },
    },
  }
})
