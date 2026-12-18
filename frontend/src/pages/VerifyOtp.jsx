import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const initialEmail = location.state?.email || '';
  const demoOtp = location.state?.demoOtp;

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/verify-otp', {
        email: email.trim(),
        otp: otp.trim(),
      });
      toast.success('Email verified! You can now sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid or expired OTP.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="brand" style={{ justifyContent: 'center' }}>
            <span className="brand-icon">U</span>
            <span>UniKart</span>
          </Link>
          <h2>Verify your email</h2>
          <p>Enter the OTP sent to your student email</p>
        </div>

        {demoOtp && (
          <div className="banner banner-info" style={{ marginBottom: '1.15rem' }}>
            <div>
              <strong>Demo Mode OTP:</strong>{' '}
              <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem' }}>
                {demoOtp}
              </span>
              <div style={{ fontSize: '0.78rem', marginTop: '0.15rem' }}>
                SMTP is not configured on the server; use this code to verify.
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="verify-email">
              Campus Email
            </label>
            <input
              id="verify-email"
              className="input"
              type="email"
              placeholder="you@student.annauniv.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="verify-otp">
              Verification OTP
            </label>
            <input
              id="verify-otp"
              className="input"
              type="text"
              inputMode="numeric"
              placeholder="Enter OTP code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Verify Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          <Link to="/login" style={{ color: 'var(--primary-hover)', fontWeight: 600 }}>
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
