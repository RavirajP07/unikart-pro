import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';

const RESEND_INTERVAL_SECONDS = 60;

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const initialEmail = location.state?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_INTERVAL_SECONDS);

  const handleResend = useCallback(
    async (isAuto = false) => {
      const targetEmail = email.trim();
      if (!targetEmail || resending || loading) return;

      setResending(true);
      try {
        await api.post('/api/auth/resend-otp', { email: targetEmail });
        setSecondsLeft(RESEND_INTERVAL_SECONDS);
        toast.info(
          isAuto
            ? '1 minute elapsed — a fresh OTP was resent to your email.'
            : 'A fresh OTP has been sent to your email.'
        );
      } catch (err) {
        setSecondsLeft(RESEND_INTERVAL_SECONDS);
        toast.error(getErrorMessage(err, 'Could not resend OTP.'));
      } finally {
        setResending(false);
      }
    },
    [email, resending, loading, toast]
  );

  useEffect(() => {
    if (!email.trim() || otp.trim()) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          handleResend(true);
          return RESEND_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [email, otp, handleResend]);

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
            {resending
              ? 'Sending fresh OTP...'
              : otp.trim()
                ? 'Ready to verify'
                : `Auto-resend in ${secondsLeft}s`}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={resending || !email.trim()}
            onClick={() => handleResend(false)}
          >
            {resending ? 'Sending...' : 'Resend Now'}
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
