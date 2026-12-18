import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Browse' },
  { to: '/create', label: 'Post Request' },
  { to: '/my-requests', label: 'My Requests' },
  { to: '/deliveries', label: 'My Deliveries' },
  { to: '/profile', label: 'Profile' },
];

export default function Layout({ onLogout, theme, onToggleTheme, children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = () => {
    onLogout();
    toast.info('Signed out of UniKart');
    navigate('/login');
  };

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/dashboard" className="brand">
            <span className="brand-icon">U</span>
            <span>UniKart</span>
          </Link>

          <nav className="nav-tabs" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-tab${isActive ? ' active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            {onToggleTheme && (
              <button
                type="button"
                className="theme-toggle"
                onClick={onToggleTheme}
                aria-label="Toggle color theme"
              >
                {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container">{children}</main>
    </>
  );
}
