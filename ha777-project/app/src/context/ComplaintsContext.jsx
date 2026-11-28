import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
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
  } catch {
    /* ignore */
  }
}

/* Firestore document → app ka complaint object */
function fromDoc(d) {
  const data = d.data();
  return {
    id: data.ticketId || d.id,
    docId: d.id,
    type: data.type || '',
    name: data.name || '',
    mobile: data.mobile || '',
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
  const [source, setSource] = useState(isFirebaseConfigured ? 'firestore' : 'local');

  /* ---------------- Firestore live sync ---------------- */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    let unsubscribe = () => {};

    try {
      const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
      unsubscribe = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map(fromDoc);
          setComplaints(list);
          writeLocal(list);
          setSource('firestore');
        },
        (err) => {
          console.warn('[HA777] Firestore read failed — using local storage.', err.code);
          setSource('local');
        }
      );
    } catch (err) {
      console.warn('[HA777] Firestore unavailable — using local storage.', err);
      setSource('local');
    }

    return () => unsubscribe();
  }, []);

  /* ---------------- Local fallback persistence ---------------- */
  useEffect(() => {
    if (source !== 'local') return;
    writeLocal(complaints);
  }, [complaints, source]);

  /* ---------------- Add ---------------- */
  const addComplaint = useCallback(
    async (complaint) => {
      const ticketId = 'H' + Date.now().toString().slice(-7);
      const entry = {
        ...complaint,
        ticketId,
        createdAt: serverTimestamp(),
        date: new Date().toISOString(),
      };

      if (isFirebaseConfigured && db && source === 'firestore') {
        try {
          await addDoc(collection(db, COLLECTION), entry);
          return { id: ticketId };
        } catch (err) {
          console.warn('[HA777] Firestore write failed — saving locally.', err.code);
        }
      }

      // local fallback
      const local = { ...complaint, id: ticketId, date: new Date().toISOString() };
      setComplaints((prev) => [local, ...prev]);
      return local;
    },
    [source]
  );

  /* ---------------- Clear all ---------------- */
  const clearAll = useCallback(async () => {
    if (isFirebaseConfigured && db && source === 'firestore') {
      try {
        const snap = await getDocs(collection(db, COLLECTION));
        await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, COLLECTION, d.id))));
        return;
      } catch (err) {
        console.warn('[HA777] Firestore delete failed.', err.code);
      }
    }
    setComplaints([]);
  }, [source]);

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
