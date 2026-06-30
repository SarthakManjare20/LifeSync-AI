import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

export default function ResultBox({ result }) {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success('Report copied to clipboard! 📋');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ai-result" style={{ position: 'relative' }}>
      <button
        onClick={handleCopy}
        style={{
          position: 'absolute',
          top: '1rem',
          right: '1rem',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          padding: '4px 10px',
          borderRadius: '6px',
          fontSize: '0.8rem',
          cursor: 'pointer',
          fontWeight: 500,
          transition: 'all 0.2s ease'
        }}
      >
        {copied ? '✓ Copied' : '📋 Copy'}
      </button>

      <div className="markdown-body">
        <ReactMarkdown>{result}</ReactMarkdown>
      </div>
    </div>
  );
}
