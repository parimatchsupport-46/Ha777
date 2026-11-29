import { Routes, Route, Navigate } from 'react-router-dom';
import { useAdminAuth } from './context/AdminAuthContext.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ComplaintDetail from './pages/ComplaintDetail.jsx';
import Settings from './pages/Settings.jsx';
import Archive from './pages/Archive.jsx';

/* Login nahi hai to login page par bhejo */
function Protected({ children }) {
  const { user, loading } = useAdminAuth();

  if (loading) return <div className="auth-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

/* Login hai to dashboard par bhejo */
function PublicOnly({ children }) {
  const { user, loading } = useAdminAuth();

  if (loading) return <div className="auth-loading">Loading…</div>;
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function AdminApp() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />

      <Route element={<Protected><AdminLayout /></Protected>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/complaint/:id" element={<ComplaintDetail />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
