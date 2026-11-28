/* =========================================================
   HA777 — Firebase Setup  (AUTO-GENERATED)
   Ye file scripts/generate-config.mjs se banti hai.
   Isko directly edit na karein — .env file edit karein
   aur `npm run config` chalayein.
   ========================================================= */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-app.js';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
} from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCs-Sw1hpSReWuAnVhHsKtb1ajZp_OVdJ8',
  authDomain: 'new-blog-2b15e.firebaseapp.com',
  projectId: 'new-blog-2b15e',
  storageBucket: 'new-blog-2b15e.firebasestorage.app',
  messagingSenderId: '694308724175',
  appId: '1:694308724175:web:bd26e81f0472b018e546ba',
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
