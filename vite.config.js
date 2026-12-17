import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: '/',
  envPrefix: ['VITE_', 'REACT_APP_'],
  plugins: [react({ include: /\.[jt]sx?$/ })],
  esbuild: {
    loader: 'jsx',
    jsx: 'automatic',
    include: /(?:src|tests)\/.*\.[jt]sx?$/,
    exclude: [],
  },
  resolve: {
    alias: {
      src: path.resolve(rootDir, 'src'),
      '@components': path.resolve(rootDir, 'src/components'),
      '@assets': path.resolve(rootDir, 'src/assets'),
      '@hooks': path.resolve(rootDir, 'src/hooks'),
      '@store': path.resolve(rootDir, 'src/store'),
      '@utils': path.resolve(rootDir, 'src/components/utils'),
      '@data': path.resolve(rootDir, 'src/data'),
      '@test': path.resolve(rootDir, 'src/test'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'legacy-js-api'],
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'build',
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (!id.includes('/node_modules/')) {
            return;
          }
          if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('/node_modules/framer-motion/') || id.includes('/node_modules/motion-')) {
            return 'motion-vendor';
          }
          if (id.includes('/node_modules/date-fns/')) {
            return 'date-vendor';
          }
          if (
            id.includes('/node_modules/react-router') ||
            id.includes('/node_modules/@remix-run/')
          ) {
            return 'router-vendor';
          }
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    include: [
      'src/**/__tests__/**/*.{js,jsx,ts,tsx}',
      'src/**/*.{spec,test}.{js,jsx,ts,tsx}',
      'tests/unit/**/*.{spec,test}.{js,jsx,ts,tsx}',
    ],
    coverage: {
      reporter: ['json-summary', 'text'],
    },
  },
});
