import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* =========================================================
   HA777 — Support Portal (standalone)
   Dev  : npm run dev    → http://localhost:5173
   Build: npm run build  → dist/
   ========================================================= */

export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist' },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    allowedHosts: true,
  },
});
