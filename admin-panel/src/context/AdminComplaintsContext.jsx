import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
  deleteDoc,
  addDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase.js';

const AdminComplaintsContext = createContext(null);

const COLLECTION = 'complaints';   // active complaints
const ARCHIVE = 'archive';         // deleted complaints (backup)

/* Firestore doc → app object */
export function fromDoc(d) {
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
    date:
      data.createdAt && typeof data.createdAt.toDate === 'function'
        ? data.createdAt.toDate().toISOString()
        : data.date || new Date().toISOString(),
    archivedAt:
      data.archivedAt && typeof data.archivedAt.toDate === 'function'
        ? data.archivedAt.toDate().toISOString()
        : data.archivedAt || null,
    raw: data,
  };
}

export function AdminComplaintsProvider({ children }) {
  const [complaints, setComplaints] = useState([]);
  const [archive, setArchive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [archiveLoading, setArchiveLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ---------------- Active complaints (live) ---------------- */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setError('Firebase not configured — .env file me Firebase details add karein.');
      setLoading(false);
      setArchiveLoading(false);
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
              ? 'Firestore permissions — rules me read/update/delete allow karna hoga (firestore.rules).'
              : 'Firestore read error: ' + err.code
          );
          setLoading(false);
        }
      );
    } catch (err) {
      console.warn('[HA777 Admin] Firestore unavailable:', err);
      setError('Firestore unavailable.');
      setLoading(false);
      setArchiveLoading(false);
    }

    return () => unsub();
  }, []);

  /* ---------------- Archive (live) ---------------- */
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    let unsub = () => {};

    try {
      const q = query(collection(db, ARCHIVE), orderBy('archivedAt', 'desc'));

      unsub = onSnapshot(
        q,
        (snap) => {
          setArchive(snap.docs.map(fromDoc));
          setArchiveLoading(false);
        },
        (err) => {
          console.warn('[HA777 Admin] Archive read error:', err.code);
          setArchiveLoading(false);
        }
      );
    } catch (err) {
      console.warn('[HA777 Admin] Archive unavailable:', err);
      setArchiveLoading(false);
    }

    return () => unsub();
  }, []);

  /* ---------------- Status update ---------------- */
  const updateStatus = useCallback(async (complaint, newStatus) => {
    if (!isFirebaseConfigured || !db) throw new Error('Firebase not configured');
    if (!complaint || !complaint.docId) throw new Error('Complaint document not found');

    await updateDoc(doc(db, COLLECTION, complaint.docId), { status: newStatus });

    setComplaints((prev) =>
      prev.map((c) => (c.id === complaint.id ? { ...c, status: newStatus } : c))
    );
    return true;
  }, []);

  /* ---------------- Delete → Archive ----------------
     1. complaint ka poora data archive collection me copy
     2. original document delete
  ------------------------------------------------ */
  const deleteComplaint = useCallback(async (complaint) => {
    if (!isFirebaseConfigured || !db) throw new Error('Firebase not configured');
    if (!complaint || !complaint.docId) throw new Error('Complaint document not found');

    const source = complaint.raw || {};

    // 1) backup copy in archive
    await addDoc(collection(db, ARCHIVE), {
      ...source,
      ticketId: complaint.id,
      deletedAt: serverTimestamp(),
      archivedAt: serverTimestamp(),
    });

    // 2) original delete
    await deleteDoc(doc(db, COLLECTION, complaint.docId));

    setComplaints((prev) => prev.filter((c) => c.id !== complaint.id));
    return true;
  }, []);

  /* ---------------- Restore from archive ---------------- */
  const restoreComplaint = useCallback(async (archived) => {
    if (!isFirebaseConfigured || !db) throw new Error('Firebase not configured');
    if (!archived || !archived.docId) throw new Error('Archive document not found');

    const source = { ...(archived.raw || {}) };
    delete source.deletedAt;
    delete source.archivedAt;

    // wapas complaints collection me
    await addDoc(collection(db, COLLECTION), {
      ...source,
      ticketId: archived.id,
      createdAt: source.createdAt || serverTimestamp(),
    });

    // archive se hatao
    await deleteDoc(doc(db, ARCHIVE, archived.docId));

    return true;
  }, []);

  /* ---------------- Permanently delete from archive ---------------- */
  const deleteArchived = useCallback(async (archived) => {
    if (!isFirebaseConfigured || !db) throw new Error('Firebase not configured');
    if (!archived || !archived.docId) throw new Error('Archive document not found');

    await deleteDoc(doc(db, ARCHIVE, archived.docId));
    setArchive((prev) => prev.filter((c) => c.docId !== archived.docId));
    return true;
  }, []);

  const getComplaint = useCallback(
    (id) => complaints.find((c) => String(c.id) === String(id)) || null,
    [complaints]
  );

  const getArchived = useCallback(
    (id) => archive.find((c) => String(c.id) === String(id)) || null,
    [archive]
  );

  return (
    <AdminComplaintsContext.Provider
      value={{
        complaints,
        archive,
        loading,
        archiveLoading,
        error,
        updateStatus,
        deleteComplaint,
        restoreComplaint,
        deleteArchived,
        getComplaint,
        getArchived,
      }}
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
