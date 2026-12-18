import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// --- AXIOS CONFIG ---
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- AUTH PAGES ---
const Landing = () => (
  <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>
    <h1 style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '1rem' }}>UniKart Pro</h1>
    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
      <Link to="/login"><button style={{ width: '150px' }}>Login</button></Link>
      <Link to="/register"><button className="btn-secondary" style={{ width: '150px' }}>Register</button></Link>
    </div>
  </div>
);

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, formData);
      navigate('/verify', { state: { email: formData.email } });
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };
  return (
    <div className="auth-container">
      <h2>Register</h2>
      <form onSubmit={handleRegister}>
        <input type="text" placeholder="Name" onChange={e => setFormData({...formData, name: e.target.value})} required />
        <input type="email" placeholder="Email" onChange={e => setFormData({...formData, email: e.target.value})} required />
        <input type="text" placeholder="Phone" onChange={e => setFormData({...formData, phone: e.target.value})} required />
        <input type="password" placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} required />
        <button type="submit">Register</button>
      </form>
    </div>
  );
};

const VerifyOtp = () => {
  const navigate = useNavigate();
  const email = useLocation().state?.email;
  const [otp, setOtp] = useState('');
  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/auth/verify-otp`, { email, otp });
      navigate('/login');
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };
  return (
    <div className="auth-container">
      <h2>Verify OTP</h2>
      <form onSubmit={handleVerify}>
        <input type="text" placeholder="OTP" onChange={e => setOtp(e.target.value)} required />
        <button type="submit">Verify</button>
      </form>
    </div>
  );
};

const Login = ({ setToken }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };
  return (
    <div className="auth-container">
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <input type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

// --- APP PAGES ---
const Layout = ({ setToken, children }) => (
  <>
    <header className="header">
      <div className="logo">UniKart Pro</div>
      <div style={{display: 'flex', gap: '1rem'}}>
        <Link to="/dashboard"><button className="btn-secondary">Browse</button></Link>
        <Link to="/create"><button className="btn-secondary">Post Request</button></Link>
        <Link to="/deliveries"><button className="btn-secondary">My Deliveries</button></Link>
        <button onClick={() => { setToken(null); localStorage.removeItem('token'); }}>Logout</button>
      </div>
    </header>
    <div className="container">{children}</div>
  </>
);

const CreateRequest = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ storeName: 'Gurunath' });
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/orders/create`, formData);
      alert('Request posted!');
      navigate('/dashboard');
    } catch (err) { alert('Error posting request'); }
  };
  return (
    <div className="auth-container">
      <h2>Post a Request</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="What do you need?" onChange={e => setFormData({...formData, itemDetails: e.target.value})} required />
        <select onChange={e => setFormData({...formData, storeName: e.target.value})} style={{width:'100%', padding:'0.85rem', marginBottom:'1rem', borderColor:'var(--border)'}}>
          <option>Gurunath</option>
          <option>Kotturpuram Juice</option>
        </select>
        <input type="number" placeholder="Estimated Price (₹)" onChange={e => setFormData({...formData, estimatedPrice: e.target.value})} required />
        <input type="number" placeholder="Tip Amount (₹)" onChange={e => setFormData({...formData, tip: e.target.value})} required />
        <button type="submit">Post Request</button>
      </form>
    </div>
  );
};

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    axios.get(`${API_URL}/api/orders/pending`).then(res => setOrders(res.data));
  }, []);

  const handleAccept = async (id) => {
    try {
      await axios.post(`${API_URL}/api/orders/${id}/accept`);
      alert('Order Accepted! Check My Deliveries.');
      setOrders(orders.filter(o => o._id !== id));
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <h2>Pending Requests</h2>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem'}}>
        {orders.length === 0 ? <p>No requests right now.</p> : orders.map(order => (
          <div key={order._id} className="card">
            <span className="badge">{order.storeName}</span>
            <h3>{order.itemDetails}</h3>
            <p>Customer: {order.customer?.name}</p>
            <div className="price-tag">Cost: ₹{order.estimatedPrice} | Tip: +₹{order.tip}</div>
            <button onClick={() => handleAccept(order._id)}>Accept Job</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const MyDeliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  useEffect(() => {
    axios.get(`${API_URL}/api/orders/my-deliveries`).then(res => setDeliveries(res.data));
  }, []);

  const handleComplete = async (id) => {
    const otp = prompt('Enter the 4-digit PIN from the customer:');
    if (!otp) return;
    try {
      await axios.post(`${API_URL}/api/orders/${id}/complete`, { otp });
      alert('Delivery successful!');
      setDeliveries(deliveries.filter(d => d._id !== id));
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <h2>My Active Deliveries</h2>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem'}}>
        {deliveries.length === 0 ? <p>You have no active deliveries.</p> : deliveries.map(order => (
          <div key={order._id} className="card" style={{borderColor: 'var(--primary)'}}>
            <span className="badge">Status: {order.status}</span>
            <h3>{order.itemDetails}</h3>
            <p>Customer: {order.customer?.name} ({order.customer?.phone})</p>
            <p>Store: {order.storeName}</p>
            <div className="price-tag">Tip to Collect: ₹{order.tip}</div>
            <button onClick={() => handleComplete(order._id)}>Complete & Enter OTP</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  
  const ProtectedRoute = ({ children }) => token ? <Layout setToken={setToken}>{children}</Layout> : <Navigate to="/login" />;

  return (
    <Router>
      <Routes>
        <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Landing />} />
        <Route path="/login" element={<Login setToken={setToken} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify" element={<VerifyOtp />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/create" element={<ProtectedRoute><CreateRequest /></ProtectedRoute>} />
        <Route path="/deliveries" element={<ProtectedRoute><MyDeliveries /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
};

export default App;
