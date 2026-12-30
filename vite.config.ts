import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { generate } from './scripts/generate-seo.mjs';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'workezzy-static-seo',
    apply: 'build',
    writeBundle: { order: 'post', sequential: true, handler(output) {
      if (output.dir) generate(output.dir);
    } }
  }],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
});
