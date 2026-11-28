import React from 'react';
import './ErrorMessage.css';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  onRetry,
  retryLabel = 'Try Again',
}) => {
  return (
    <div className="vg-error-banner" role="alert">
      <div className="vg-error-banner__content">
        <span className="vg-error-banner__icon" aria-hidden="true">⚠</span>
        <span className="vg-error-banner__text">{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="vg-error-banner__retry" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  );
};
