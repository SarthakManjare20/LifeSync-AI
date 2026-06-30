import React, { useState } from 'react';
import PriorityBadge from './PriorityBadge.jsx';

export default function TaskCard({ task, onToggle, onDelete }) {
  const [showTip, setShowTip] = useState(false);

  if (!task) return null;

  const now = new Date();
  const due = new Date(task.deadline);
  const diffHours = Math.round((due - now) / 3600000);

  let dueDisplay = `📅 Due ${due.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
  let isDueSoon = false;

  if (task.completed) {
    dueDisplay = `✅ Completed`;
  } else if (due < now) {
    const overdueHours = Math.abs(diffHours);
    dueDisplay = overdueHours > 24
      ? `⚠️ Overdue by ${Math.round(overdueHours / 24)} days`
      : `⚠️ Overdue by ${overdueHours || 1} hours`;
  } else if (diffHours <= 6) {
    isDueSoon = true;
    dueDisplay = `🔥 Due in ${diffHours || 1} hours`;
  }

  const categoryEmojis = {
    study: '📚',
    work: '💼',
    personal: '🏠',
    health: '💪',
    other: '📌'
  };
  const catIcon = categoryEmojis[task.category] || '📌';

  return (
    <div className={`task-card ${task.completed ? 'completed' : ''} ${task.isOverdue || (due < now && !task.completed) ? 'overdue' : ''}`}
      style={{ position: 'relative' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={!!task.completed}
          onChange={() => onToggle && onToggle(task._id)}
          style={{
            width: '20px',
            height: '20px',
            accentColor: 'var(--accent)',
            cursor: 'pointer',
            marginTop: '3px'
          }}
        />

        {/* Content */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <h4 style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              textDecoration: task.completed ? 'line-through' : 'none',
              wordBreak: 'break-word'
            }}>
              {task.title}
            </h4>

            <button
              onClick={() => {
                if (window.confirm(`Delete "${task.title}"?`)) {
                  onDelete && onDelete(task._id);
                }
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '1.1rem',
                padding: '2px'
              }}
              title="Delete Task"
            >
              ✕
            </button>
          </div>

          {task.description && (
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {task.description}
            </p>
          )}

          {/* Meta Row */}
          <div className="task-meta">
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              color: due < now && !task.completed ? 'var(--danger)' : isDueSoon ? 'var(--warning)' : 'var(--text-secondary)'
            }}>
              {dueDisplay}
            </span>

            <PriorityBadge priority={task.priority} />

            <span className="tag">
              {catIcon} {task.category || 'other'}
            </span>

            {task.estimatedMinutes && (
              <span className="tag">
                ⏱ {task.estimatedMinutes} min
              </span>
            )}

            {task.aiSuggestion && (
              <button
                onClick={() => setShowTip(!showTip)}
                style={{
                  background: 'var(--accent-glow)',
                  border: '1px solid var(--accent)',
                  color: 'var(--accent)',
                  borderRadius: '12px',
                  padding: '2px 8px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                💡 AI Tip {showTip ? '▲' : '▼'}
              </button>
            )}
          </div>

          {/* Collapsible AI Tip */}
          {showTip && task.aiSuggestion && (
            <div style={{
              marginTop: '0.75rem',
              padding: '0.75rem',
              background: 'var(--bg-input)',
              borderLeft: '3px solid var(--accent)',
              borderRadius: '0 8px 8px 0',
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              lineHeight: 1.4
            }}>
              <strong style={{ color: 'var(--accent)' }}>💡 Coach Tip: </strong>
              {task.aiSuggestion}
            </div>
          )}

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
              {task.tags.map((t, idx) => (
                <span key={idx} style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
