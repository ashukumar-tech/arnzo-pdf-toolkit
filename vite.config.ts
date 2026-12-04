import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  ssgOptions: {
    entry: 'src/main.tsx',
    script: 'defer',
    formatting: 'none'
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          'pdf-engine': ['pdf-lib'],
          'pdf-renderer': ['pdfjs-dist']
        }
      }
    }
  }
})
