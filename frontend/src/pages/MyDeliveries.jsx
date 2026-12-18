import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';
import { compressImageToDataUrl } from '../utils/imageCompress';
import StatusPill from '../components/StatusPill';
import CardSkeleton from '../components/CardSkeleton';

export default function MyDeliveries() {
  const toast = useToast();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [pinInputs, setPinInputs] = useState({});

  const fetchDeliveries = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await api.get('/api/orders/my-deliveries');
        setDeliveries(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (!silent) {
          toast.error(getErrorMessage(err, 'Failed to load active deliveries.'));
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    fetchDeliveries(false);
    const interval = setInterval(() => fetchDeliveries(true), 8000);
    return () => clearInterval(interval);
  }, [fetchDeliveries]);

  const handleQrUpload = async (orderId, file) => {
    if (!file) return;
    setBusyId(orderId);
    try {
      const qrCodeUrl = await compressImageToDataUrl(file);
      await api.post(`/api/orders/${orderId}/upload-qr`, { qrCodeUrl });
      toast.success('Store QR uploaded! Waiting for customer payment confirmation.');
      await fetchDeliveries(true);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to upload QR code.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkArrived = async (orderId) => {
    setBusyId(orderId);
    try {
      await api.post(`/api/orders/${orderId}/arrived`);
      toast.success('Marked as arrived! Ask the customer for their 4-digit PIN.');
      await fetchDeliveries(true);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update delivery status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (e, orderId) => {
    e.preventDefault();
    const otp = (pinInputs[orderId] || '').trim();
    if (!/^\d{4}$/.test(otp)) {
      toast.error('Please enter the 4-digit delivery PIN from the customer.');
      return;
    }

    setBusyId(orderId);
    try {
      await api.post(`/api/orders/${orderId}/complete`, { otp });
      toast.success('Delivery completed! Tip added to your profile.');
      setDeliveries((prev) => prev.filter((d) => d._id !== orderId));
      setPinInputs((prev) => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid PIN or completion failed.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Active Deliveries</h1>
          <p className="page-subtitle">
            Upload merchant QR codes, mark arrival at hostel, and verify 4-digit handoff PINs
          </p>
        </div>
        <Link to="/dashboard" className="btn btn-outline-primary">
          Find More Jobs
        </Link>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : deliveries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏃</div>
          <h3>No active deliveries</h3>
          <p>Browse pending campus requests to accept a delivery and earn tips.</p>
          <Link to="/dashboard" className="btn btn-primary">
            Browse Requests
          </Link>
        </div>
      ) : (
        <div className="grid-cards">
          {deliveries.map((order) => {
            const isBusy = busyId === order._id;
            const canUploadQr =
              order.status === 'Accepted' || order.status === 'Awaiting Payment';
            const canMarkArrived = order.status === 'Item Bought';
            const canComplete = order.status === 'Arrived at Hostel';

            return (
              <div
                key={order._id}
                className="card"
                style={{ borderColor: 'var(--primary-border)' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="store-badge">{order.storeName}</span>
                  <StatusPill status={order.status} />
                </div>

                <div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>
                    {order.itemDetails}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    <strong>Drop:</strong> {order.deliveryLocation || 'Hostel'}
                  </p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    <strong>Customer:</strong> {order.customer?.name || 'Student'}{' '}
                    {order.customer?.phone && (
                      <>
                        &bull;{' '}
                        <a
                          href={`tel:${order.customer.phone}`}
                          style={{ color: 'var(--primary-hover)', fontWeight: 600 }}
                        >
                          {order.customer.phone}
                        </a>
                      </>
                    )}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-muted)',
                    fontSize: '0.9rem',
                  }}
                >
                  <span>Est. Cost: ₹{order.estimatedPrice}</span>
                  <strong style={{ color: 'var(--accent-green)' }}>
                    Tip: +₹{order.tip}
                  </strong>
                </div>

                {canUploadQr && (
                  <div
                    style={{
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px dashed var(--border-strong)',
                      background: 'var(--surface-muted)',
                    }}
                  >
                    <label
                      htmlFor={`qr-${order._id}`}
                      className="form-label"
                      style={{ display: 'block', marginBottom: '0.4rem' }}
                    >
                      {order.qrCodeUrl ? 'Replace Store UPI QR Code' : 'Upload Store UPI QR Code'}
                    </label>
                    <input
                      id={`qr-${order._id}`}
                      type="file"
                      accept="image/*"
                      disabled={isBusy}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        handleQrUpload(order._id, file);
                        e.target.value = '';
                      }}
                      style={{ fontSize: '0.84rem', width: '100%' }}
                    />
                    {order.qrCodeUrl && (
                      <div style={{ marginTop: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <img
                          src={order.qrCodeUrl}
                          alt="Uploaded store QR"
                          style={{
                            width: 56,
                            height: 56,
                            objectFit: 'cover',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                          }}
                        />
                        <span className="form-hint">
                          QR uploaded. Waiting for customer payment.
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {canMarkArrived && (
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    disabled={isBusy}
                    onClick={() => handleMarkArrived(order._id)}
                  >
                    {isBusy ? <span className="spinner" /> : 'Mark Arrived at Hostel'}
                  </button>
                )}

                {canComplete && (
                  <form
                    onSubmit={(e) => handleComplete(e, order._id)}
                    style={{
                      display: 'flex',
                      gap: '0.5rem',
                      alignItems: 'center',
                      marginTop: 'auto',
                    }}
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      className="input"
                      placeholder="4-digit PIN"
                      value={pinInputs[order._id] || ''}
                      onChange={(e) =>
                        setPinInputs((prev) => ({
                          ...prev,
                          [order._id]: e.target.value.replace(/\D/g, '').slice(0, 4),
                        }))
                      }
                      style={{ flex: '0 0 120px', textAlign: 'center', fontWeight: 700, letterSpacing: '0.15em' }}
                      required
                    />
                    <button
                      type="submit"
                      className="btn btn-success"
                      style={{ flex: 1 }}
                      disabled={isBusy}
                    >
                      {isBusy ? <span className="spinner" /> : 'Complete Delivery'}
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
