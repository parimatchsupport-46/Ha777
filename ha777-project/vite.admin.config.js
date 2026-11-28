import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

/* =========================================================
   Admin Panel — React (standalone build)
   Alag URL par deploy karne ke liye.
   Build:  npm run build:admin  →  dist-admin/
   Dev:    npm run dev:admin    →  http://localhost:5186/
   ========================================================= */

export default defineConfig({
  plugins: [react()],
  base: './',                 // kisi bhi domain / sub-folder par chalega
  build: {
    outDir: 'dist-admin',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5186,
    strictPort: false,
    allowedHosts: true,
  },
});
