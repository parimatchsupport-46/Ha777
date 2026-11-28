import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5175,
    strictPort: false,
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      // Portal (React) — admin panel ka apna alag build hai
      input: {
        portal: 'index.html',
      },
    },
  },
});
