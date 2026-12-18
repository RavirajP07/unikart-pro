import React from 'react';

export default function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid-cards">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card" aria-hidden="true">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="skeleton" style={{ width: 96, height: 24 }} />
            <div className="skeleton" style={{ width: 72, height: 24 }} />
          </div>
          <div className="skeleton" style={{ width: '80%', height: 22 }} />
          <div className="skeleton" style={{ width: '60%', height: 16 }} />
          <div className="skeleton" style={{ width: '48%', height: 16 }} />
          <div className="skeleton" style={{ width: '100%', height: 40, marginTop: '0.5rem' }} />
        </div>
      ))}
    </div>
  );
}
