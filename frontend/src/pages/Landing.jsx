import React from 'react';
import { Link } from 'react-router-dom';

const STEPS = [
  {
    step: '01',
    title: 'Post Request',
    desc: 'Pick a store, item, hostel drop, and tip.',
  },
  {
    step: '02',
    title: 'Pay Store QR',
    desc: 'Peer shares the merchant QR; pay the store directly.',
  },
  {
    step: '03',
    title: 'PIN Handoff',
    desc: 'Share your 4-digit PIN at delivery.',
  },
];

export default function Landing({ theme, onToggleTheme }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-color)' }}>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">U</span>
            <span>UniKart</span>
          </Link>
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
            <Link to="/login" className="btn btn-secondary btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Register
            </Link>
          </div>
        </div>
      </header>

      <div className="container">
        <section className="hero" style={{ padding: '2.75rem 2.25rem' }}>
          <span
            className="pill"
            style={{
              background: 'rgba(16, 185, 129, 0.18)',
              color: '#6ee7b7',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              marginBottom: '0.85rem',
            }}
          >
            Anna University Campus
          </span>
          <h1>Campus Delivery by Peers</h1>
          <p>
            Order from Gurunath or Kotturpuram. Delivered by verified students before 9 PM.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.5rem' }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started
            </Link>
            <Link
              to="/login"
              className="btn btn-lg"
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.28)',
              }}
            >
              Sign In
            </Link>
          </div>
        </section>

        <section style={{ marginTop: '2rem' }}>
          <h2 className="page-title" style={{ fontSize: '1.25rem', marginBottom: '0.85rem' }}>
            How It Works
          </h2>
          <div className="grid-3">
            {STEPS.map((item) => (
              <div key={item.step} className="card card-hover">
                <span
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: 'var(--primary)',
                    letterSpacing: '0.08em',
                  }}
                >
                  STEP {item.step}
                </span>
                <h3 style={{ fontSize: '1.08rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
