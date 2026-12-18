import React, { useState } from 'react';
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

function ProtectedRoute({ token, onLogout, children }) {
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Layout onLogout={onLogout}>{children}</Layout>;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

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
            element={token ? <Navigate to="/dashboard" replace /> : <Landing />}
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
              <ProtectedRoute token={token} onLogout={handleLogout}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout}>
                <CreateRequest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-requests"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout}>
                <MyRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/deliveries"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout}>
                <MyDeliveries />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute token={token} onLogout={handleLogout}>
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
