/* =========================================================
   HA777 Admin — Data Source  |  data.js
   Firestore se complaints read/update karta hai.
   Firestore available na ho to demo data fallback.
   ========================================================= */

import { db, isFirebaseConfigured } from '../firebase/config.js';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
  doc,
  getDocs,
} from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-firestore.js';

const COLLECTION = 'complaints';

/* ---------- Demo data (fallback) ---------- */
export const HA777_DEMO_COMPLAINTS = [
  {
    id: 'H4820193', docId: null, type: 'Deposit', name: 'Rahul Sharma',
    mobile: '9876543210', email: 'rahul.sharma@gmail.com', amount: '5000',
    status: 'Pending', message: '', image: '', date: '2026-11-29T10:12:00',
  },
  {
    id: 'H4820187', docId: null, type: 'Withdrawal', name: 'Amit Verma',
    mobile: '9812345678', email: 'amit.verma@yahoo.com', amount: '12000',
    status: 'Processing', message: '', image: '', date: '2026-11-29T09:35:00',
  },
  {
    id: 'H4820172', docId: null, type: 'Account', name: 'Priya Singh',
    mobile: '9765432109', email: 'priya.singh@gmail.com', amount: '',
    status: 'Pending',
    message: 'My account is locked and I am unable to login since yesterday. Please unlock it.',
    image: '', date: '2026-11-29T08:50:00',
  },
  {
    id: 'H4820150', docId: null, type: 'Deposit', name: 'Sandeep Yadav',
    mobile: '9700112233', email: 'sandeep.y@outlook.com', amount: '2500',
    status: 'Failed', message: '', image: '', date: '2026-11-28T21:05:00',
  },
  {
    id: 'H4820141', docId: null, type: 'Withdrawal', name: 'Neha Gupta',
    mobile: '9988776655', email: 'neha.gupta@gmail.com', amount: '8500',
    status: 'Success', message: '', image: '', date: '2026-11-28T18:40:00',
  },
  {
    id: 'H4820133', docId: null, type: 'Deposit', name: 'Vikas Kumar',
    mobile: '9654321098', email: 'vikas.k@gmail.com', amount: '15000',
    status: 'Success', message: '', image: '', date: '2026-11-28T15:22:00',
  },
  {
    id: 'H4820118', docId: null, type: 'Account', name: 'Ravi Patel',
    mobile: '9811223344', email: 'ravi.patel@gmail.com', amount: '',
    status: 'Processing',
    message: 'Please change my registered mobile number, I lost my old number.',
    image: '', date: '2026-11-27T19:10:00',
  },
  {
    id: 'H4820092', docId: null, type: 'Withdrawal', name: 'Sunita Devi',
    mobile: '9090909090', email: 'sunita.devi@gmail.com', amount: '3000',
    status: 'Pending', message: '', image: '', date: '2026-11-27T11:45:00',
  },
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

export const firestoreEnabled = isFirebaseConfigured && !!db;

/* ---------- Live subscription ---------- */
export function subscribeComplaints(onData, onError) {
  if (!firestoreEnabled) {
    onData(HA777_DEMO_COMPLAINTS, 'demo');
    return () => {};
  }

  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map(fromDoc);
      // Firestore khaali ho to demo data dikhao
      if (!list.length) onData(HA777_DEMO_COMPLAINTS, 'demo');
      else onData(list, 'firestore');
    },
    (err) => {
      console.warn('[HA777] Firestore error:', err.code, err.message);
      if (onError) onError(err);
      onData(HA777_DEMO_COMPLAINTS, 'demo');
    }
  );
}

/* ---------- Read once (detail page) ---------- */
export async function fetchComplaint(ticketId) {
  if (!firestoreEnabled) {
    return HA777_DEMO_COMPLAINTS.find((c) => String(c.id) === String(ticketId)) || null;
  }

  const snap = await getDocs(collection(db, COLLECTION));
  const list = snap.docs.map(fromDoc);
  const found = list.find((c) => String(c.id) === String(ticketId));
  if (found) return found;

  return HA777_DEMO_COMPLAINTS.find((c) => String(c.id) === String(ticketId)) || null;
}

/* ---------- Status update ---------- */
export async function updateComplaintStatus(complaint, newStatus) {
  if (firestoreEnabled && complaint && complaint.docId) {
    await updateDoc(doc(db, COLLECTION, complaint.docId), { status: newStatus });
  }
  complaint.status = newStatus;
  return complaint;
}
