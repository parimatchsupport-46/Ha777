/* =========================================================
   HA777 — Live Chat link
   Admin panel → Settings me jo Live Chat URL set hota hai,
   wahi Firestore ke `settings/liveChat` document me save hota hai.
   User panel usi URL par redirect karta hai.
   ========================================================= */

import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';

export const SETTINGS_COLLECTION = 'settings';
export const LIVE_CHAT_DOC = 'liveChat';

/* Local cache — admin URL set nahi karta to bhi purana link yaad rehta hai */
const CACHE_KEY = 'ha777LiveChatUrl';

export function readCachedLiveChatUrl() {
  try {
    return localStorage.getItem(CACHE_KEY) || '';
  } catch {
    return '';
  }
}

function writeCache(url) {
  try {
    if (url) localStorage.setItem(CACHE_KEY, url);
    else localStorage.removeItem(CACHE_KEY);
  } catch { /* ignore */ }
}

/* URL ke aage https:// lagana, agar user bina protocol ke daale */
export function normalizeUrl(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return 'https://' + value;
}

/* Live chat URL live sync (admin panel se turant update) */
export function useLiveChatUrl() {
  const [url, setUrl] = useState(readCachedLiveChatUrl);
  const [ready, setReady] = useState(!isFirebaseConfigured || !db);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const ref = doc(db, SETTINGS_COLLECTION, LIVE_CHAT_DOC);

    const unsub = onSnapshot(
      ref,
      (snap) => {
        const value = snap.exists() ? normalizeUrl(snap.data().url) : '';
        setUrl(value);
        writeCache(value);
        setReady(true);
      },
      (err) => {
        console.warn('[HA777] Live chat setting read failed:', err.code);
        setReady(true);
      }
    );

    return () => unsub();
  }, []);

  return { url, ready };
}
