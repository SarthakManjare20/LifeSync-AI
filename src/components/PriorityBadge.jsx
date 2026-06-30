import React from 'react';

export default function PriorityBadge({ priority = 'medium' }) {
  const lower = String(priority).toLowerCase();
  if (lower === 'high') {
    return <span className="badge-high">🔴 High</span>;
  }
  if (lower === 'low') {
    return <span className="badge-low">🟢 Low</span>;
  }
  return <span className="badge-medium">🟡 Medium</span>;
}
