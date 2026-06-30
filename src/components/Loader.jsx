import React from 'react';

export default function Loader({ text = 'LifeSync AI is thinking...' }) {
  return (
    <div className="loader-wrap">
      <div className="spinner"></div>
      <span style={{ fontWeight: 500, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
        {text}
      </span>
    </div>
  );
}
