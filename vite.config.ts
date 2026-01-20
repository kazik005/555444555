import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 5000,
    strictPort: true,
    host: '0.0.0.0',
  },
  preview: {
    port: 5000,
    strictPort: true,
    host: '0.0.0.0',
  }
});