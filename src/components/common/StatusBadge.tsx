import React from 'react';
import './StatusBadge.css';

interface StatusBadgeProps {
  status: string;
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

function inferTone(status: string): NonNullable<StatusBadgeProps['tone']> {
  const s = status.toLowerCase();
  if (
    ['active', 'available', 'verified', 'success', 'completed', 'paid', 'online', 'resolved', 'ok'].some((k) =>
      s.includes(k)
    )
  ) {
    return 'success';
  }
  if (
    ['charging', 'in progress', 'processing', 'upcoming', 'confirmed', 'reserved', 'on site'].some((k) =>
      s.includes(k)
    )
  ) {
    return 'info';
  }
  if (['pending', 'warning', 'degraded', 'maintenance', 'busy'].some((k) => s.includes(k))) {
    return 'warning';
  }
  if (
    ['failed', 'faulted', 'suspended', 'disputed', 'cancelled', 'offline', 'critical', 'error'].some((k) =>
      s.includes(k)
    )
  ) {
    return 'danger';
  }
  return 'neutral';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, tone }) => {
  const resolvedTone = tone || inferTone(status);
  return <span className={`vg-status-badge vg-status-badge--${resolvedTone}`}>{status}</span>;
};
