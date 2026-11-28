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

/* ---------------- Demo data (fallback) ---------------- */
export const DEMO_COMPLAINTS = [
  { id: 'H4820193', docId: null, type: 'Deposit', name: 'Rahul Sharma', mobile: '9876543210', email: 'rahul.sharma@gmail.com', amount: '5000', status: 'Pending', message: '', image: '', date: '2026-11-29T10:12:00' },
  { id: 'H4820187', docId: null, type: 'Withdrawal', name: 'Amit Verma', mobile: '9812345678', email: 'amit.verma@yahoo.com', amount: '12000', status: 'Processing', message: '', image: '', date: '2026-11-29T09:35:00' },
  { id: 'H4820172', docId: null, type: 'Account', name: 'Priya Singh', mobile: '9765432109', email: 'priya.singh@gmail.com', amount: '', status: 'Pending', message: 'My account is locked and I am unable to login since yesterday. Please unlock it.', image: '', date: '2026-11-29T08:50:00' },
  { id: 'H4820150', docId: null, type: 'Deposit', name: 'Sandeep Yadav', mobile: '9700112233', email: 'sandeep.y@outlook.com', amount: '2500', status: 'Failed', message: '', image: '', date: '2026-11-28T21:05:00' },
  { id: 'H4820141', docId: null, type: 'Withdrawal', name: 'Neha Gupta', mobile: '9988776655', email: 'neha.gupta@gmail.com', amount: '8500', status: 'Success', message: '', image: '', date: '2026-11-28T18:40:00' },
  { id: 'H4820133', docId: null, type: 'Deposit', name: 'Vikas Kumar', mobile: '9654321098', email: 'vikas.k@gmail.com', amount: '15000', status: 'Success', message: '', image: '', date: '2026-11-28T15:22:00' },
  { id: 'H4820118', docId: null, type: 'Account', name: 'Ravi Patel', mobile: '9811223344', email: 'ravi.patel@gmail.com', amount: '', status: 'Processing', message: 'Please change my registered mobile number, I lost my old number.', image: '', date: '2026-11-27T19:10:00' },
  { id: 'H4820092', docId: null, type: 'Withdrawal', name: 'Sunita Devi', mobile: '9090909090', email: 'sunita.devi@gmail.com', amount: '3000', status: 'Pending', message: '', image: '', date: '2026-11-27T11:45:00' },
];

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
  const [source, setSource] = useState(isFirebaseConfigured && db ? 'firestore' : 'demo');

  /* ---------------- Firestore live sync ---------------- */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setComplaints(DEMO_COMPLAINTS);
      setSource('demo');
      return;
    }

    let unsub = () => {};

    try {
      const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));

      unsub = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map(fromDoc);
          if (list.length === 0) {
            setComplaints(DEMO_COMPLAINTS);
            setSource('demo');
          } else {
            setComplaints(list);
            setSource('firestore');
          }
        },
        (err) => {
          console.warn('[HA777 Admin] Firestore error:', err.code);
          setComplaints(DEMO_COMPLAINTS);
          setSource('demo');
        }
      );
    } catch (err) {
      console.warn('[HA777 Admin] Firestore unavailable:', err);
      setComplaints(DEMO_COMPLAINTS);
      setSource('demo');
    }

    return () => unsub();
  }, []);

  /* ---------------- Status update ---------------- */
  const updateStatus = useCallback(
    async (complaint, newStatus) => {
      setComplaints((prev) =>
        prev.map((c) => (c.id === complaint.id ? { ...c, status: newStatus } : c))
      );

      if (isFirebaseConfigured && db && complaint.docId) {
        await updateDoc(doc(db, COLLECTION, complaint.docId), { status: newStatus });
      }
      return true;
    },
    []
  );

  const getComplaint = useCallback(
    (id) => complaints.find((c) => String(c.id) === String(id)) || null,
    [complaints]
  );

  return (
    <AdminComplaintsContext.Provider value={{ complaints, source, updateStatus, getComplaint }}>
      {children}
    </AdminComplaintsContext.Provider>
  );
}

export function useAdminComplaints() {
  const ctx = useContext(AdminComplaintsContext);
  if (!ctx) throw new Error('useAdminComplaints must be used inside AdminComplaintsProvider');
  return ctx;
}
