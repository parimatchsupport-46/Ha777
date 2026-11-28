/* =========================================================
   HA777 — Admin Auth  |  auth.js
   Firebase Auth (Email + Password)
   Ek baar login → browser me session save → auto login
   ========================================================= */

import { auth, isFirebaseConfigured, enablePersistentLogin } from '../firebase/config.js';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';

export const LOGIN_PAGE = 'login.html';
const SESSION_KEY = 'ha777AdminSession';

/* ---------------- Guard ----------------
   Har protected page ke top pe:
   requireAuth(function (user) { ...init page... })
----------------------------------------- */
export function requireAuth(onReady) {
  // Firebase configured nahi hai → demo mode (bina login)
  if (!isFirebaseConfigured || !auth) {
    console.warn('[HA777] Firebase config missing — running in DEMO mode.');
    var demo = getDemoSession();
    if (demo) { onReady(demo); return; }
    window.location.replace(LOGIN_PAGE);
    return;
  }

  onAuthStateChanged(auth, function (user) {
    if (user) {
      var session = {
        uid: user.uid,
        email: user.email,
        name: user.displayName || (user.email || '').split('@')[0],
      };
      saveSession(session);
      onReady(session);
    } else {
      clearSession();
      window.location.replace(LOGIN_PAGE);
    }
  });
}

/* ---------------- Login ---------------- */
export async function loginAdmin(email, password, remember) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured. Please add your Firebase details in the .env file.');
  }

  if (remember) await enablePersistentLogin();

  var cred = await signInWithEmailAndPassword(auth, email, password);

  var session = {
    uid: cred.user.uid,
    email: cred.user.email,
    name: cred.user.displayName || (cred.user.email || '').split('@')[0],
  };

  saveSession(session);
  return session;
}

/* ---------------- Logout ---------------- */
export async function logoutAdmin() {
  clearSession();
  if (auth) {
    try { await signOut(auth); } catch (e) { /* ignore */ }
  }
  window.location.replace(LOGIN_PAGE);
}

/* ---------------- Session helpers ---------------- */
export function saveSession(session) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {}
}

export function getDemoSession() {
  try {
    var raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
}

/* Error messages ko readable banata hai */
export function authErrorMessage(code) {
  var map = {
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-not-found': 'No admin account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Please check your connection.',
    'auth/user-disabled': 'This admin account has been disabled.',
  };
  return map[code] || 'Login failed. Please try again.';
}
