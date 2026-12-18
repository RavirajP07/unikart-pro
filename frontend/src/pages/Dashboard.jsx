import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';
import CardSkeleton from '../components/CardSkeleton';

const STORE_FILTERS = ['All', 'Gurunath', 'Kotturpuram Juice', 'Other'];

export default function Dashboard() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);

  const [search, setSearch] = useState('');
  const [store, setStore] = useState('All');
  const [sort, setSort] = useState('tip_desc');

  const fetchOrders = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const params = { sort };
        if (store !== 'All') params.store = store;
        if (search.trim()) params.search = search.trim();
        const res = await api.get('/api/orders/pending', { params });
        setOrders(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (!silent) {
          toast.error(getErrorMessage(err, 'Failed to load pending requests.'));
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [store, search, sort, toast]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders(false);
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleAccept = async (orderId) => {
    setAcceptingId(orderId);
    try {
      await api.post(`/api/orders/${orderId}/accept`);
      toast.success('Job accepted! Head to My Deliveries to upload the store QR.');
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not accept this job.'));
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Campus Requests</h1>
          <p className="page-subtitle">
            Pick up nearby orders on your way back and earn instant peer tips
          </p>
        </div>
        <Link to="/create" className="btn btn-primary">
          + Post Request
        </Link>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="search"
            className="input"
            placeholder="Search items, hostel, or student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chip-group" role="group" aria-label="Filter by store">
          {STORE_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip${store === s ? ' active' : ''}`}
              onClick={() => setStore(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="chip-group" role="group" aria-label="Sort orders">
          <button
            type="button"
            className={`chip${sort === 'tip_desc' ? ' active' : ''}`}
            onClick={() => setSort('tip_desc')}
          >
            Highest Tip
          </button>
          <button
            type="button"
            className={`chip${sort === 'newest' ? ' active' : ''}`}
            onClick={() => setSort('newest')}
          >
            Newest
          </button>
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🛵</div>
          <h3>No pending requests right now</h3>
          <p>
            Try clearing your filters or check back in a few seconds — this feed refreshes
            automatically.
          </p>
          <Link to="/create" className="btn btn-outline-primary">
            Post a Request Yourself
          </Link>
        </div>
      ) : (
        <div className="grid-cards">
          {orders.map((order) => (
            <div key={order._id} className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span className="store-badge">{order.storeName}</span>
                <span
                  className="pill pill-delivered"
                  style={{ fontSize: '0.84rem' }}
                >
                  +₹{order.tip} Tip
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>
                  {order.itemDetails}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <strong>Drop:</strong> {order.deliveryLocation || 'Hostel Gate'}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Requested by {order.customer?.name || 'Campus Peer'}
                </p>
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div className="form-hint">Est. Item Cost</div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                    ₹{order.estimatedPrice}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={acceptingId === order._id}
                  onClick={() => handleAccept(order._id)}
                >
                  {acceptingId === order._id ? <span className="spinner" /> : 'Accept Job'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
