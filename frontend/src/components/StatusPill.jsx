import React from 'react';

const STATUS_CLASS = {
  Pending: 'pill-pending',
  Accepted: 'pill-accepted',
  'Awaiting Payment': 'pill-awaiting',
  'Item Bought': 'pill-bought',
  'Arrived at Hostel': 'pill-arrived',
  Delivered: 'pill-delivered',
  Cancelled: 'pill-cancelled',
};

export default function StatusPill({ status }) {
  const cls = STATUS_CLASS[status] || 'pill-pending';
  return <span className={`pill ${cls}`}>{status || 'Pending'}</span>;
}
