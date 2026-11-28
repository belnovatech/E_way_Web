import React from 'react';
import './Loader.css';

interface LoaderProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  inline?: boolean;
}

export const Loader: React.FC<LoaderProps> = ({
  label = 'Loading...',
  size = 'md',
  inline = false,
}) => {
  return (
    <div className={`vg-loader ${inline ? 'vg-loader--inline' : ''}`} role="status" aria-live="polite">
      <span className={`vg-loader__spinner vg-loader__spinner--${size}`} aria-hidden="true" />
      {label && <span className="vg-loader__label">{label}</span>}
    </div>
  );
};
