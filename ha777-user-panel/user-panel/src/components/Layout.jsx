import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import SideMenu from './SideMenu.jsx';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="logo-link">
            <img src={logo} alt="HA777" className="logo" />
          </Link>

          <button
            type="button"
            className="menu-btn"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      <Outlet />
    </>
  );
}
