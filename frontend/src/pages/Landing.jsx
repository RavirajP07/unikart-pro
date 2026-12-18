import React from 'react';
import { Link } from 'react-router-dom';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Post Your Request',
    desc: 'Pick a campus store, list what you need, set your hostel drop point, and choose a peer delivery tip.',
  },
  {
    step: '02',
    title: 'Peer Accepts & Shares QR',
    desc: 'A verified student runner picks up your order and uploads the merchant UPI QR so you pay the store directly.',
  },
  {
    step: '03',
    title: '4-Digit PIN Handoff',
    desc: 'When your runner arrives at your hostel, share your 4-digit delivery PIN to confirm handoff and release the job.',
  },
];

const HIGHLIGHTS = [
  {
    badge: 'Campus Store',
    title: 'Gurunath Store',
    desc: 'Stationery, lab records, snacks, and daily hostel essentials right inside campus.',
  },
  {
    badge: 'Fresh & Quick',
    title: 'Kotturpuram Juice',
    desc: 'Fresh juices, shakes, and evening refreshers delivered straight to your block.',
  },
  {
    badge: 'Safety & Trust',
    title: '9 PM Curfew & 4-Digit OTP',
    desc: 'Curfew-aware ordering with verified @student.annauniv.edu accounts and PIN-protected handoffs.',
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
        <section className="hero">
          <span
            className="pill"
            style={{
              background: 'rgba(16, 185, 129, 0.18)',
              color: '#6ee7b7',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              marginBottom: '1rem',
            }}
          >
            Built for Anna University Campus
          </span>
          <h1>Campus Essentials, Delivered by Peers</h1>
          <p>
            Skip the walk across campus or earn quick tips on your way back to the hostel.
            Peer-to-peer delivery with direct merchant QR payment and 4-digit OTP handoff.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.75rem' }}>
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

        <section style={{ marginTop: '2.75rem' }}>
          <div className="page-header" style={{ marginBottom: '1rem' }}>
            <div>
              <h2 className="page-title" style={{ fontSize: '1.4rem' }}>
                How UniKart Works
              </h2>
              <p className="page-subtitle">Three simple steps from request to hostel handoff</p>
            </div>
          </div>
          <div className="grid-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="card card-hover">
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    color: 'var(--primary)',
                    letterSpacing: '0.08em',
                  }}
                >
                  STEP {item.step}
                </span>
                <h3 style={{ fontSize: '1.12rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ marginTop: '2.75rem' }}>
          <div className="page-header" style={{ marginBottom: '1rem' }}>
            <div>
              <h2 className="page-title" style={{ fontSize: '1.4rem' }}>
                Campus Stores &amp; Curfew Highlights
              </h2>
              <p className="page-subtitle">Designed around real campus spots and hostel timings</p>
            </div>
          </div>
          <div className="grid-3">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="card card-hover">
                <div>
                  <span className="store-badge">{item.badge}</span>
                </div>
                <h3 style={{ fontSize: '1.12rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
