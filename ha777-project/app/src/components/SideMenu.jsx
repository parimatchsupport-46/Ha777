import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import logo from '../assets/logo.png';
import { HomeIcon, DocIcon, InfoIcon } from './Icons.jsx';

export default function SideMenu({ open, onClose }) {
  // body class + Esc key
  useEffect(() => {
    if (open) document.body.classList.add('menu-open');
    else document.body.classList.remove('menu-open');

    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('menu-open');
    };
  }, [open, onClose]);

  return (
    <>
      <div className="menu-overlay" onClick={onClose} />

      <aside className="side-menu" aria-hidden={!open}>
        <div className="side-menu-head">
          <img src={logo} alt="HA777" className="side-menu-logo" />
          <button type="button" className="menu-close" onClick={onClose} aria-label="Close menu">
            &times;
          </button>
        </div>

        <nav className="side-menu-nav">
          <NavLink to="/" end className={({ isActive }) => 'menu-link' + (isActive ? ' active' : '')} onClick={onClose}>
            <span className="menu-icon"><HomeIcon /></span>
            Home
          </NavLink>

          <NavLink to="/complaints" className={({ isActive }) => 'menu-link' + (isActive ? ' active' : '')} onClick={onClose}>
            <span className="menu-icon"><DocIcon /></span>
            All Complaints
          </NavLink>

          <NavLink to="/about" className={({ isActive }) => 'menu-link' + (isActive ? ' active' : '')} onClick={onClose}>
            <span className="menu-icon"><InfoIcon /></span>
            About
          </NavLink>
        </nav>
      </aside>
    </>
  );
}
