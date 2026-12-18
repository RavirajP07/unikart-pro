import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const initialEmail = location.state?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    const targetEmail = email.trim();
    if (!targetEmail || resending || loading || cooldown > 0) return;

    setResending(true);
    try {
      await api.post('/api/auth/resend-otp', { email: targetEmail });
      setCooldown(RESEND_COOLDOWN_SECONDS);
      toast.info('A fresh OTP has been sent to your email.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not resend OTP.'));
    } finally {
      setResending(false);
    }
  };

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

        <div
          style={{
            marginTop: '1rem',
            padding: '0.75rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--surface-muted)',
            border: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.84rem',
          }}
        >
          <span style={{ color: 'var(--text-secondary)' }}>
            {cooldown > 0 ? `Resend available in ${cooldown}s` : "Didn't receive the code?"}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={resending || cooldown > 0 || !email.trim()}
            onClick={handleResend}
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          <Link to="/login" style={{ color: 'var(--primary-hover)', fontWeight: 600 }}>
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
