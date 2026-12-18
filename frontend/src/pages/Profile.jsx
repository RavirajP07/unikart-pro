import React, { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/api/auth/me')
      .then((res) => {
        if (active) setUser(res.data);
      })
      .catch((err) => {
        if (active) toast.error(getErrorMessage(err, 'Failed to load profile.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  if (loading) {
    return (
      <div className="card" style={{ maxWidth: 680, margin: '1rem auto' }}>
        <div className="skeleton" style={{ width: 180, height: 28 }} />
        <div className="skeleton" style={{ width: '60%', height: 18 }} />
        <div className="skeleton" style={{ width: '100%', height: 110 }} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="empty-state">
        <div className="empty-icon">👤</div>
        <h3>Could not load profile</h3>
        <p>Please refresh or sign in again.</p>
      </div>
    );
  }

  const strikes = user.strikes ?? 0;
  const trustLabel = strikes === 0 ? 'Trusted Peer (0 Strikes)' : `${strikes} Strike${strikes > 1 ? 's' : ''}`;
  const trustClass = strikes === 0 ? 'pill-delivered' : strikes >= 2 ? 'pill-cancelled' : 'pill-pending';

  return (
    <div style={{ maxWidth: 780, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Profile</h1>
          <p className="page-subtitle">Your campus identity, trust standing, and delivery stats</p>
        </div>
        <span className={`pill ${trustClass}`}>{trustLabel}</span>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '16px',
              background: 'var(--primary-soft)',
              color: 'var(--primary-hover)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.45rem',
              fontWeight: 800,
              border: '1px solid var(--primary-border)',
            }}
          >
            {(user.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: '1.3rem' }}>{user.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{user.email}</p>
          </div>
        </div>

        <div
          className="grid-2"
          style={{
            marginTop: '0.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border)',
          }}
        >
          <div>
            <div className="form-hint">Register Number</div>
            <div style={{ fontWeight: 700, marginTop: '0.15rem' }}>
              {user.registerNumber || 'Not available'}
            </div>
          </div>
          <div>
            <div className="form-hint">Phone Number</div>
            <div style={{ fontWeight: 700, marginTop: '0.15rem' }}>
              {user.phone || 'Not provided'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <span className="form-hint">Completed Deliveries</span>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--accent-green)' }}>
            {user.completedDeliveries ?? 0}
          </div>
          <span className="form-hint">Active jobs: {user.activeOrdersCount ?? 0}</span>
        </div>

        <div className="card">
          <span className="form-hint">Total Tips Earned</span>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--primary)' }}>
            ₹{user.totalTipsEarned ?? 0}
          </div>
          <span className="form-hint">Paid via peer deliveries</span>
        </div>

        <div className="card">
          <span className="form-hint">Posted Requests</span>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {user.postedOrdersCount ?? 0}
          </div>
          <span className="form-hint">Orders created by you</span>
        </div>
      </div>
    </div>
  );
}
