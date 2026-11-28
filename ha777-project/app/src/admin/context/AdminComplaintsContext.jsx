import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase.js';

const AdminComplaintsContext = createContext(null);
const COLLECTION = 'complaints';

/* Firestore doc → app object */
export function fromDoc(d) {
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
    date:
      data.createdAt && typeof data.createdAt.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.date || new Date().toISOString(),
  };
}

export function AdminComplaintsProvider({ children }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ---------------- Firestore live sync ---------------- */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setComplaints([]);
      setError('Firebase not configured — .env file me Firebase details add karein.');
      setLoading(false);
      return;
    }

    let unsub = () => {};

    try {
      const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));

      unsub = onSnapshot(
        q,
        (snap) => {
          setComplaints(snap.docs.map(fromDoc));
          setError(null);
          setLoading(false);
        },
        (err) => {
          console.warn('[HA777 Admin] Firestore error:', err.code);
          setComplaints([]);
          setError(
            err.code === 'permission-denied'
              ? 'Firestore permissions — rules me admin ko read access dena hoga (firestore.rules).'
              : 'Firestore read error: ' + err.code
          );
          setLoading(false);
        }
      );
    } catch (err) {
      console.warn('[HA777 Admin] Firestore unavailable:', err);
      setComplaints([]);
      setError('Firestore unavailable.');
      setLoading(false);
    }

    return () => unsub();
  }, []);

  /* ---------------- Status update ---------------- */
  const updateStatus = useCallback(async (complaint, newStatus) => {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase not configured');
    }
    if (!complaint || !complaint.docId) {
      throw new Error('Complaint document not found in Firestore');
    }

    await updateDoc(doc(db, COLLECTION, complaint.docId), { status: newStatus });

    setComplaints((prev) =>
      prev.map((c) => (c.id === complaint.id ? { ...c, status: newStatus } : c))
    );

    return true;
  }, []);

  const getComplaint = useCallback(
    (id) => complaints.find((c) => String(c.id) === String(id)) || null,
    [complaints]
  );

  return (
    <AdminComplaintsContext.Provider
      value={{ complaints, loading, error, updateStatus, getComplaint }}
    >
      {children}
    </AdminComplaintsContext.Provider>
  );
}

export function useAdminComplaints() {
  const ctx = useContext(AdminComplaintsContext);
  if (!ctx) throw new Error('useAdminComplaints must be used inside AdminComplaintsProvider');
  return ctx;
}
