import { defineConfig } from 'vite';

/* =========================================================
   Admin Panel — standalone build
   Ye build sirf admin panel ka hota hai (dist-admin/)
   Alaag URL par deploy karne ke liye.
   ========================================================= */

export default defineConfig({
  root: 'admin',
  base: './',                 // kisi bhi sub-folder / domain par kaam karega
  publicDir: false,
  server: {
    host: '0.0.0.0',
    port: 5186,
    strictPort: false,
    allowedHosts: true,
  },
  build: {
    outDir: '../dist-admin',
    emptyOutDir: true,
    // No bundling needed: admin uses native ES modules + CDN Firebase.
    // Files are copied as-is → works on any static host.
    assetsDir: 'assets',
    copyPublicDir: false,
  },
});
