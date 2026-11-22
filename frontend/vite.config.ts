import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (norm.includes('/three/') || norm.includes('@react-three/fiber')) {
            return 'three-core';
          }
          if (norm.includes('node_modules/@react-three/drei')) {
            return 'r3f-drei';
          }
          if (norm.includes('node_modules/@react-three/postprocessing') || norm.includes('node_modules/postprocessing')) {
            return 'r3f-postprocessing';
          }
          if (norm.includes('node_modules/@theatre')) {
            return 'theatre';
          }
          if (norm.includes('node_modules/cytoscape')) {
            return 'cytoscape';
          }
          if (norm.includes('node_modules/gsap') || norm.includes('node_modules/@gsap/react')) {
            return 'gsap';
          }
          if (norm.includes('node_modules/lenis')) {
            return 'lenis';
          }
          if (norm.includes('node_modules/motion')) {
            return 'motion';
          }
          if (norm.includes('node_modules/react') || norm.includes('node_modules/react-dom') || norm.includes('node_modules/react-router-dom')) {
            return 'react-vendor';
          }
        },
      },
    },
  },
  // Vitest configuration
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
} as any);
