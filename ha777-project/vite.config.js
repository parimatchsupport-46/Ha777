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
      input: {
        portal: 'index.html',
        admin: 'admin/index.html',
        adminLogin: 'admin/login.html',
        adminSettings: 'admin/settings.html',
        adminDetail: 'admin/complaint-detail.html',
      },
    },
  },
});
