/* =========================================================
   HA777 — Admin Build
   vite build (vite.admin.config.js)  →  dist-admin/
   admin.html  →  index.html  (static host ke root ke liye)

   Run: npm run build:admin
   ========================================================= */

import { renameSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

execSync('npx vite build --config vite.admin.config.js', { cwd: root, stdio: 'inherit' });

const from = resolve(root, 'dist-admin/admin.html');
const to = resolve(root, 'dist-admin/index.html');

if (existsSync(from)) {
  renameSync(from, to);
  console.log('✓ dist-admin/admin.html → dist-admin/index.html');
}

console.log('✓ dist-admin/ ready — is folder ko admin domain par upload karein');
