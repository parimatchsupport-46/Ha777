import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import AdminApp from './AdminApp.jsx';
import { AdminAuthProvider } from './context/AdminAuthContext.jsx';
import { AdminComplaintsProvider } from './context/AdminComplaintsContext.jsx';
import './styles/admin.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <AdminAuthProvider>
        <AdminComplaintsProvider>
          <AdminApp />
        </AdminComplaintsProvider>
      </AdminAuthProvider>
    </HashRouter>
  </React.StrictMode>
);
