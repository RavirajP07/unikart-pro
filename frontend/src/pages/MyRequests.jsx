import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';
import StatusPill from '../components/StatusPill';
import OrderStepper from '../components/OrderStepper';
import CardSkeleton from '../components/CardSkeleton';

export default function MyRequests() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchRequests = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await api.get('/api/orders/my-requests');
        setRequests(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (!silent) {
          toast.error(getErrorMessage(err, 'Failed to load your requests.'));
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    fetchRequests(false);
    const interval = setInterval(() => fetchRequests(true), 8000);
    return () => clearInterval(interval);
  }, [fetchRequests]);

  const handleConfirmPayment = async (orderId) => {
    setBusyId(orderId);
    try {
      await api.post(`/api/orders/${orderId}/confirm-payment`);
      toast.success('Payment confirmed! Your runner will bring the item soon.');
      await fetchRequests(true);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not confirm payment.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (orderId) => {
    setBusyId(orderId);
    try {
      await api.post(`/api/orders/${orderId}/cancel`);
      toast.info('Request cancelled.');
      await fetchRequests(true);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel request.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Requests</h1>
          <p className="page-subtitle">
            Track live delivery progress, pay merchant QR codes, and share your handoff PIN
          </p>
        </div>
        <Link to="/create" className="btn btn-primary">
          + New Request
        </Link>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No requests posted yet</h3>
          <p>Need snacks, stationery, or juice from campus? Post your first request.</p>
          <Link to="/create" className="btn btn-primary">
            Post a Request
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {requests.map((order) => {
            const isBusy = busyId === order._id;
            const showPin =
              order.deliveryOtp &&
              order.status !== 'Delivered' &&
              order.status !== 'Cancelled';

            return (
              <div key={order._id} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                      <span className="store-badge">{order.storeName}</span>
                      <StatusPill status={order.status} />
                    </div>
                    <h3 style={{ fontSize: '1.15rem' }}>{order.itemDetails}</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      <strong>Drop:</strong> {order.deliveryLocation || 'Hostel'} &bull;{' '}
                      <strong>Est. Price:</strong> ₹{order.estimatedPrice} &bull;{' '}
                      <strong>Tip:</strong> +₹{order.tip}
                    </p>
                  </div>

                  {order.buyer && (
                    <div
                      style={{
                        background: 'var(--surface-muted)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.6rem 0.9rem',
                        fontSize: '0.85rem',
                      }}
                    >
                      <div className="form-hint">Assigned Runner</div>
                      <div style={{ fontWeight: 700 }}>{order.buyer.name}</div>
                      {order.buyer.phone && (
                        <a
                          href={`tel:${order.buyer.phone}`}
                          style={{ color: 'var(--primary-hover)', fontWeight: 600 }}
                        >
                          {order.buyer.phone}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <OrderStepper status={order.status} />

                {showPin && (
                  <div className="pin-box">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                        4-Digit Delivery PIN
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Share this PIN with your runner only when receiving the items.
                      </div>
                    </div>
                    <span className="pin-digits">{order.deliveryOtp}</span>
                  </div>
                )}

                {order.status === 'Awaiting Payment' && (
                  <div
                    style={{
                      background: 'var(--accent-purple-soft)',
                      border: '1px solid #ddd6fe',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      {order.qrCodeUrl && (
                        <img
                          src={order.qrCodeUrl}
                          alt="Merchant UPI QR Code"
                          style={{
                            width: 148,
                            height: 148,
                            objectFit: 'contain',
                            borderRadius: '10px',
                            background: '#fff',
                            border: '1px solid var(--border)',
                            padding: '0.35rem',
                          }}
                        />
                      )}
                      <div>
                        <h4 style={{ color: '#5b21b6', marginBottom: '0.25rem' }}>
                          Merchant QR Ready
                        </h4>
                        <p style={{ fontSize: '0.86rem', color: '#4c1d95', maxWidth: 340 }}>
                          Scan the store&apos;s UPI QR code to pay directly, then tap below to notify your runner.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-success"
                      disabled={isBusy}
                      onClick={() => handleConfirmPayment(order._id)}
                    >
                      {isBusy ? <span className="spinner" /> : "I've Paid Merchant"}
                    </button>
                  </div>
                )}

                {order.status === 'Pending' && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      disabled={isBusy}
                      onClick={() => handleCancel(order._id)}
                    >
                      {isBusy ? <span className="spinner spinner-dark" /> : 'Cancel Request'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
