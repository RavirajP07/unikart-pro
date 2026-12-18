import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const navigate = useNavigate();
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/api/health').catch(() => {});
  }, []);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      };
      const res = await api.post('/api/auth/register', payload);
      toast.success(res.data?.message || 'OTP sent! Verify your email to continue.');
      navigate('/verify', {
        state: {
          email: res.data?.email || payload.email,
        },
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not complete registration.'));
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
          <h2>Create student account</h2>
          <p>Verify once with your campus email to order or deliver</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">
              Full Name
            </label>
            <input
              id="reg-name"
              className="input"
              type="text"
              placeholder="e.g. Karthik Sundar"
              value={formData.name}
              onChange={handleChange('name')}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Campus Email
            </label>
            <input
              id="reg-email"
              className="input"
              type="email"
              placeholder="2022103001@student.annauniv.edu"
              value={formData.email}
              onChange={handleChange('email')}
              required
            />
            <span className="form-hint">Use your official @student.annauniv.edu email address</span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-phone">
              Phone Number
            </label>
            <input
              id="reg-phone"
              className="input"
              type="tel"
              placeholder="10-digit mobile number"
              value={formData.phone}
              onChange={handleChange('phone')}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              className="input"
              type="password"
              placeholder="Minimum 6 characters"
              minLength={6}
              value={formData.password}
              onChange={handleChange('password')}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Register & Send OTP'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already verified?{' '}
          <Link to="/login" style={{ color: 'var(--primary-hover)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
