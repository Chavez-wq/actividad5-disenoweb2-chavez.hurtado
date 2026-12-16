import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Configuración de Vite con el plugin de Vue y un proxy hacia Ollama.
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // Las peticiones a /ollama se envían a Ollama sin ese prefijo.
      '/ollama': {
        target: 'http://localhost:11434',
        changeOrigin: true,
        rewrite: (ruta) => ruta.replace(/^\/ollama/, ''),
        configure: (proxy) => {
          // Ollama solo acepta peticiones de orígenes locales.
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('Origin', 'http://localhost:11434')
          })
        },
      },
    },
  },
})
