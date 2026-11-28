/* =========================================================
   HA777 — Config Generator
   .env  →  admin/firebase/config.js

   Run:  npm run config
   (build:admin aur dev:admin se pehle automatically chalta hai)
   ========================================================= */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(root, '.env');
const outPath = resolve(root, 'admin/firebase/config.js');

/* ---------- .env parse ---------- */
function parseEnv(text) {
  const out = {};
  text.split('\n').forEach((line) => {
    const clean = line.trim();
    if (!clean || clean.startsWith('#')) return;
    const eq = clean.indexOf('=');
    if (eq === -1) return;
    const key = clean.slice(0, eq).trim();
    let value = clean.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  });
  return out;
}

if (!existsSync(envPath)) {
  console.error('✗ .env file not found. Copy .env.example to .env and fill your Firebase details.');
  process.exit(1);
}

const env = parseEnv(readFileSync(envPath, 'utf8'));

const get = (k) => env[k] || '';

const config = {
  apiKey: get('VITE_FIREBASE_API_KEY'),
  authDomain: get('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: get('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: get('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: get('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: get('VITE_FIREBASE_APP_ID'),
};

const missing = Object.entries(config)
  .filter(([, v]) => !v)
  .map(([k]) => k);

if (missing.length) {
  console.warn('⚠ Missing values in .env:', missing.join(', '));
}

/* ---------- generate ---------- */
const file = `/* =========================================================
   HA777 — Firebase Setup  (AUTO-GENERATED)
   Ye file scripts/generate-config.mjs se banti hai.
   Isko directly edit na karein — .env file edit karein
   aur \`npm run config\` chalayein.
   ========================================================= */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-app.js';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
} from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: '${config.apiKey}',
  authDomain: '${config.authDomain}',
  projectId: '${config.projectId}',
  storageBucket: '${config.storageBucket}',
  messagingSenderId: '${config.messagingSenderId}',
  appId: '${config.appId}',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

/* Login session browser me save → ek baar login, phir auto login */
export function enablePersistentLogin() {
  if (!auth) return Promise.resolve();
  return setPersistence(auth, browserLocalPersistence).catch(function (err) {
    console.warn('[HA777] Persistence error:', err);
  });
}

export default app;
`;

writeFileSync(outPath, file, 'utf8');
console.log('✓ admin/firebase/config.js generated from .env');
