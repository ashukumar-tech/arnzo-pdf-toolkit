import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // vite-react-ssg reads this extension when its CLI runs the production build.
  // @ts-expect-error ssgOptions is a vite-react-ssg-specific Vite config extension.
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
