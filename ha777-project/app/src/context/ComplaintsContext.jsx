import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'ha777Complaints';
const ComplaintsContext = createContext(null);

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function ComplaintsProvider({ children }) {
  const [complaints, setComplaints] = useState(readStorage);

  // keep in sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    } catch {
      /* ignore */
    }
  }, [complaints]);

  const addComplaint = useCallback((complaint) => {
    const entry = {
      id: 'H' + Date.now().toString().slice(-7),
      date: new Date().toISOString(),
      ...complaint,
    };
    setComplaints((prev) => [entry, ...prev]);
    return entry;
  }, []);

  const clearAll = useCallback(() => setComplaints([]), []);

  return (
    <ComplaintsContext.Provider value={{ complaints, addComplaint, clearAll }}>
      {children}
    </ComplaintsContext.Provider>
  );
}

export function useComplaints() {
  const ctx = useContext(ComplaintsContext);
  if (!ctx) throw new Error('useComplaints must be used inside ComplaintsProvider');
  return ctx;
}
