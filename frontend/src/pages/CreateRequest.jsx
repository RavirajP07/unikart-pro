import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useToast } from '../context/ToastContext';

const STORES = [
  { id: 'Gurunath', label: 'Gurunath Store', desc: 'Stationery, snacks & essentials' },
  { id: 'Kotturpuram Juice', label: 'Kotturpuram Juice', desc: 'Fresh juices & shakes' },
  { id: 'Other', label: 'Other Campus Spot', desc: 'Canteen, xerox, or gate pickup' },
];

const TIP_PRESETS = [15, 25, 40, 60];

export default function CreateRequest() {
  const navigate = useNavigate();
  const toast = useToast();

  const [storeName, setStoreName] = useState('Gurunath');
  const [itemDetails, setItemDetails] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [tip, setTip] = useState('25');
  const [submitting, setSubmitting] = useState(false);

  const parsedPrice = Math.max(0, Number(estimatedPrice) || 0);
  const parsedTip = Math.max(0, Number(tip) || 0);
  const totalOutlay = parsedPrice + parsedTip;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!itemDetails.trim() || !deliveryLocation.trim()) {
      toast.error('Please fill in item details and drop location.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/api/orders/create', {
        storeName,
        itemDetails: itemDetails.trim(),
        deliveryLocation: deliveryLocation.trim(),
        estimatedPrice: Number(estimatedPrice),
        tip: Number(tip),
      });
      toast.success('Request posted! Runners nearby can now accept it.');
      navigate('/my-requests');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to post request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 940, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Post a Delivery Request</h1>
          <p className="page-subtitle">
            Tell peers what you need and where to drop it on campus
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="form-group">
            <label className="form-label">Select Store</label>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {STORES.map((store) => {
                const selected = storeName === store.id;
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => setStoreName(store.id)}
                    style={{
                      textAlign: 'left',
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      border: selected
                        ? '2px solid var(--primary)'
                        : '1px solid var(--border-strong)',
                      background: selected ? 'var(--primary-soft)' : 'var(--surface)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {store.label}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {store.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="req-items">
              Item Details
            </label>
            <textarea
              id="req-items"
              className="textarea"
              placeholder="e.g. 2x Blue Gel Pens, 1x A4 Ruled Notebook, 1x Cold Coffee"
              value={itemDetails}
              onChange={(e) => setItemDetails(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="req-location">
              Hostel / Drop Location
            </label>
            <input
              id="req-location"
              className="input"
              type="text"
              placeholder="e.g. Kurinji Hostel Block B, Room 204"
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div className="form-group">
              <label className="form-label" htmlFor="req-price">
                Estimated Item Price (₹)
              </label>
              <input
                id="req-price"
                className="input"
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 120"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
                required
              />
              <span className="form-hint">
                You will pay the exact store bill directly via the runner&apos;s merchant QR.
              </span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="req-tip">
                Peer Delivery Tip (₹)
              </label>
              <div className="chip-group" style={{ marginBottom: '0.65rem' }}>
                {TIP_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`chip${Number(tip) === preset ? ' active' : ''}`}
                    onClick={() => setTip(String(preset))}
                  >
                    ₹{preset}
                  </button>
                ))}
              </div>
              <input
                id="req-tip"
                className="input"
                type="number"
                min="0"
                step="1"
                placeholder="Custom tip amount"
                value={tip}
                onChange={(e) => setTip(e.target.value)}
                required
              />
            </div>
          </div>

          <div
            className="card"
            style={{
              background: 'var(--surface-muted)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <h3 style={{ fontSize: '1.05rem' }}>Order Summary</h3>
            <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.92rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Store</span>
                <strong>{storeName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Estimated Item Cost</span>
                <span>₹{parsedPrice}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Peer Delivery Tip</span>
                <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>
                  +₹{parsedTip}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '0.6rem',
                  marginTop: '0.25rem',
                  borderTop: '1px solid var(--border-strong)',
                  fontSize: '1.05rem',
                  fontWeight: 800,
                }}
              >
                <span>Estimated Total</span>
                <span>₹{totalOutlay}</span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={submitting}
            >
              {submitting ? <span className="spinner" /> : 'Post Delivery Request'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
