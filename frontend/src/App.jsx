import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import Dashboard from './pages/Dashboard';
import CreateRequest from './pages/CreateRequest';
import MyRequests from './pages/MyRequests';
import MyDeliveries from './pages/MyDeliveries';
import Profile from './pages/Profile';

function ProtectedRoute({ token, onLogout, theme, onToggleTheme, children }) {
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return (
    <Layout onLogout={onLogout} theme={theme} onToggleTheme={onToggleTheme}>
      {children}
    </Layout>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [theme, setTheme] = useState(() => localStorage.getItem('unikart_theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('unikart_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const handleLogin = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <ToastProvider>
      <Router>
        <Routes>
          <Route
            path="/"
            element={
              token ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Landing theme={theme} onToggleTheme={toggleTheme} />
              )
            }
          />
          <Route
            path="/login"
            element={
              token ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />
            }
          />
          <Route
            path="/register"
            element={token ? <Navigate to="/dashboard" replace /> : <Register />}
          />
          <Route path="/verify" element={<VerifyOtp />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme}>
                <CreateRequest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-requests"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme}>
                <MyRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/deliveries"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme}>
                <MyDeliveries />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme}>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to={token ? '/dashboard' : '/'} replace />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}
