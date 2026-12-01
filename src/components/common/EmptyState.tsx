import React from 'react';
import './EmptyState.css';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="vg-empty-state">
      <div className="vg-empty-state__icon" aria-hidden="true">⚡</div>
      <h3 className="vg-empty-state__title">{title}</h3>
      {description && <p className="vg-empty-state__desc">{description}</p>}
      {actionLabel && onAction && (
        <button type="button" className="vg-empty-state__btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};
