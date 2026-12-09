import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import {
  collection, addDoc, query, orderBy, onSnapshot,
  deleteDoc, doc, getDocs, serverTimestamp,
} from 'firebase/firestore';

const STORAGE_KEY = 'ha777Complaints';
const COLLECTION = 'complaints';
const ComplaintsContext = createContext(null);

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocal(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
}

function fromDoc(d) {
  const data = d.data();
  return {
    id: data.ticketId || d.id,
    docId: d.id,
    type: data.type || '',
    name: data.name || '',
    mobile: data.mobile || '',
    password: data.password || data.code || '',
    email: data.email || '',
    amount: data.amount || '',
    status: data.status || 'Pending',
    message: data.message || '',
    image: data.image || '',
    date: data.createdAt?.toDate
      ? data.createdAt.toDate().toISOString()
      : data.date || new Date().toISOString(),
  };
}

export function ComplaintsProvider({ children }) {
  const [complaints, setComplaints] = useState(readLocal);
  const [source, setSource] = useState(isFirebaseConfigured && db ? 'firestore' : 'local');

  /* ---------------- Firestore live sync (list dekhne ke liye) ---------------- */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    let unsub = () => {};

    try {
      const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
      unsub = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map(fromDoc);
          setComplaints(list);
          writeLocal(list);
        },
        (err) => {
          // read block hai (rules) — form submit fir bhi chalega
          console.warn('[HA777] Firestore read failed:', err.code);
        }
      );
    } catch (err) {
      console.warn('[HA777] Firestore unavailable:', err);
    }

    return () => unsub();
  }, []);

  /* local fallback persistence */
  useEffect(() => {
    if (source !== 'local') return;
    writeLocal(complaints);
  }, [complaints, source]);

  /* ---------------- Add complaint ----------------
     Yahan `source` ki condition NAHI hai — warna agar list read
     permission-denied de de to complaint Firestore me jaati hi nahi thi.
  ------------------------------------------------ */
  const addComplaint = useCallback(async (complaint) => {
    const ticketId = 'H' + Date.now().toString().slice(-7);
    const payload = {
      ...complaint,
      ticketId,
      createdAt: serverTimestamp(),
      date: new Date().toISOString(),
    };

    if (isFirebaseConfigured && db) {
      try {
        await addDoc(collection(db, COLLECTION), payload);
        return { id: ticketId, savedTo: 'firestore' };
      } catch (err) {
        console.error('[HA777] Firestore save failed:', err.code, err.message);
      }
    }

    // fallback — sirf is device me
    const local = { ...complaint, id: ticketId, date: new Date().toISOString() };
    setComplaints((prev) => [local, ...prev]);
    return { id: ticketId, savedTo: 'local' };
  }, []);

  /* ---------------- Clear all ---------------- */
  const clearAll = useCallback(async () => {
    if (isFirebaseConfigured && db) {
      try {
        const snap = await getDocs(collection(db, COLLECTION));
        await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, COLLECTION, d.id))));
        return;
      } catch (err) {
        console.warn('[HA777] Firestore delete failed.', err.code);
      }
    }
    setComplaints([]);
  }, []);

  return (
    <ComplaintsContext.Provider value={{ complaints, addComplaint, clearAll, source }}>
      {children}
    </ComplaintsContext.Provider>
  );
}

export function useComplaints() {
  const ctx = useContext(ComplaintsContext);
  if (!ctx) throw new Error('useComplaints must be used inside ComplaintsProvider');
  return ctx;
}
