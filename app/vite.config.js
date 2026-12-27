import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/recharts')) return 'charts'
          if (id.includes('node_modules/jspdf') || id.includes('node_modules/html2canvas')) return 'pdf'
          if (id.includes('node_modules/@microsoft/signalr')) return 'realtime'
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router-dom/') ||
            id.includes('node_modules/react-redux/') ||
            id.includes('node_modules/@reduxjs/toolkit/')
          ) return 'framework'
          return undefined
        },
      },
    },
  },
  plugins: [
    react({
      babel: {
        plugins: [

        ],
      },
    }),
  ],
  server: {
    // proxy: {
    //   '/api': {
    //     target: 'https://brun-pms-backend.runasp.net',
    //     changeOrigin: true,
    //     ws: true,
    //   },
    // },
    proxy: {
      '/api': {
        target: 'https://brun-pms-backend.runasp.net',
        changeOrigin: true,
        ws: true,
      },
    },

  },
}))
