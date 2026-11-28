import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured, enablePersistentLogin } from '../firebase.js';

const AdminAuthContext = createContext(null);

function readSession() {
  try {
    const raw = localStorage.getItem('ha777AdminSession');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSession(session) {
  try {
    if (session) localStorage.setItem('ha777AdminSession', JSON.stringify(session));
    else localStorage.removeItem('ha777AdminSession');
  } catch {
    /* ignore */
  }
}

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(readSession);
  const [loading, setLoading] = useState(true);

  /* ---------------- auth state ---------------- */
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      // demo mode — localStorage session
      setLoading(false);
      return;
    }

    enablePersistentLogin();

    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        const session = {
          uid: u.uid,
          email: u.email,
          name: u.displayName || (u.email || '').split('@')[0],
        };
        writeSession(session);
        setUser(session);
      } else {
        writeSession(null);
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  /* ---------------- login ---------------- */
  const login = useCallback(async (email, password, remember = true) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Please check the .env file.');
    }

    if (remember) await enablePersistentLogin();

    const cred = await signInWithEmailAndPassword(auth, email, password);
    const session = {
      uid: cred.user.uid,
      email: cred.user.email,
      name: cred.user.displayName || (cred.user.email || '').split('@')[0],
    };
    writeSession(session);
    setUser(session);
    return session;
  }, []);

  /* ---------------- logout ---------------- */
  const logout = useCallback(async () => {
    writeSession(null);
    setUser(null);
    if (auth) {
      try {
        await signOut(auth);
      } catch {
        /* ignore */
      }
    }
  }, []);

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}

/* ---------------- Error messages ---------------- */
export function authErrorMessage(code) {
  const map = {
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-not-found': 'No admin account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Please check your connection.',
    'auth/user-disabled': 'This admin account has been disabled.',
    'auth/unauthorized-domain': 'This domain is not authorized in Firebase Authentication settings.',
    'auth/operation-not-allowed': 'Email/Password sign-in is not enabled in Firebase.',
  };
  return map[code] || 'Login failed. Please try again.';
}
