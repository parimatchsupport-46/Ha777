import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
const logo = '/logo.png';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';

const DashboardIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
  </svg>
);

const ArchiveIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="4" width="18" height="4.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
    <path d="M4.8 8.5V19a1.8 1.8 0 0 0 1.8 1.8h10.8a1.8 1.8 0 0 0 1.8-1.8V8.5" stroke="currentColor" strokeWidth="1.9" />
    <path d="M9.5 12.5h5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.9" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.36a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.36a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.64 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.64h.09A1.7 1.7 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.64a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.36 9v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M10 8l-4 4 4 4M6 12h9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HEADINGS = {
  '/': 'Dashboard',
  '/archive': 'Archive',
  '/settings': 'Settings',
};

export default function AdminLayout() {
  const { user, logout } = useAdminAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  /* page change hone par mobile drawer band */
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  /* drawer open hone par scroll lock */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const heading = pathname.startsWith('/complaint') ? 'Complaint Detail' : HEADINGS[pathname] || 'Dashboard';

  const handleLogout = () => {
    if (window.confirm('Logout from admin panel?')) logout();
  };

  return (
    <>
      <aside className={'sidebar' + (menuOpen ? ' open' : '')}>
        <div className="sidebar-brand">
          <img src={logo} alt="HA777" className="brand-logo" />
          <span className="brand-tag">Admin</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              'nav-link' + (isActive || pathname.startsWith('/complaint') ? ' active' : '')
            }
          >
            <span className="nav-icon"><DashboardIcon /></span>
            Home
          </NavLink>

          <NavLink
            to="/archive"
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            <span className="nav-icon"><ArchiveIcon /></span>
            Archive
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            <span className="nav-icon"><SettingsIcon /></span>
            Settings
          </NavLink>
        </nav>

        <div className="sidebar-foot">
          <span className="admin-user">{user?.email || 'Admin'}</span>
          <span className="admin-role">Super Admin</span>
          <button type="button" className="btn-logout" onClick={handleLogout}>
            <LogoutIcon />
            Logout
          </button>
        </div>
      </aside>

      {menuOpen && (
        <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}

      <div className="main-wrap">
        <header className="topbar">
          <button
            type="button"
            className={'menu-toggle' + (menuOpen ? ' is-open' : '')}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span /><span /><span />
          </button>

          <h1 className="page-heading">{heading}</h1>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </>
  );
}
