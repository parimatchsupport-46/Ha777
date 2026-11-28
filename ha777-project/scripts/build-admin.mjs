/* =========================================================
   HA777 — Admin Build
   admin/  →  dist-admin/   (files as-is copy hoti hain)

   Admin panel me native ES modules + CDN Firebase use hota hai,
   isliye kisi bundler ki zaroorat nahi — jo files hain wahi
   deploy hoti hain. Ye script .env se config.js bhi generate
   karti hai.

   Run:  npm run build:admin
   ========================================================= */

import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'admin');
const out = resolve(root, 'dist-admin');

// 1) .env → admin/firebase/config.js
console.log('→ Generating Firebase config from .env …');
execSync('node scripts/generate-config.mjs', { cwd: root, stdio: 'inherit' });

// 2) clean output
if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// 3) copy
cpSync(src, out, { recursive: true });

console.log('✓ dist-admin/ ready — upload this folder to your admin domain');
console.log('  Files:');
cpSync; // noop
