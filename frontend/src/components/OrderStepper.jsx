import React from 'react';

const STEPS = [
  'Pending',
  'Accepted',
  'Awaiting Payment',
  'Item Bought',
  'Arrived at Hostel',
  'Delivered',
];

export default function OrderStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="banner banner-warning" style={{ padding: '0.6rem 0.85rem' }}>
        <span>This request was cancelled.</span>
      </div>
    );
  }

  const currentIdx = Math.max(0, STEPS.indexOf(status));

  return (
    <div className="stepper" aria-label={`Order progress: ${status}`}>
      {STEPS.map((label, idx) => {
        const isDone = idx < currentIdx || status === 'Delivered';
        const isCurrent = idx === currentIdx && status !== 'Delivered';
        const stateClass = isDone ? 'done' : isCurrent ? 'current' : '';
        return (
          <div key={label} className={`step-item ${stateClass}`}>
            <div className="step-bar" />
            <span className="step-label">{label}</span>
          </div>
        );
      })}
    </div>
  );
}
