import React from 'react';

export default function HabitCard({ habit, onCheckIn, onDelete }) {
  if (!habit) return null;

  const now = new Date();
  const nowStr = now.toISOString().slice(0, 10);
  const lastStr = habit.lastCheckedIn ? new Date(habit.lastCheckedIn).toISOString().slice(0, 10) : '';
  const isCheckedToday = nowStr === lastStr;

  // Generate last 7 days checkin status
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().slice(0, 10);
    const checked = (habit.checkIns || []).some(ci => new Date(ci.date).toISOString().slice(0, 10) === dStr);
    last7Days.push({ dateStr: dStr, checked });
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyBetween: true, gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: `${habit.color || '#7c6ff7'}22`,
            border: `1.5px solid ${habit.color || '#7c6ff7'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem'
          }}>
            {habit.icon || '⭐'}
          </div>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {habit.name}
            </h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
              {habit.frequency || 'daily'} Habit
            </span>
          </div>
        </div>

        <button
          onClick={() => window.confirm(`Delete habit "${habit.name}"?`) && onDelete && onDelete(habit._id)}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.1rem' }}
          title="Delete Habit"
        >
          ✕
        </button>
      </div>

      {habit.description && (
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {habit.description}
        </p>
      )}

      {/* Streak Display */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-input)', padding: '0.75rem 1rem', borderRadius: '12px' }}>
        <div style={{
          fontSize: '1.15rem',
          fontWeight: 700,
          color: (habit.streak || 0) >= 7 ? '#f5a623' : 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          animation: (habit.streak || 0) >= 7 ? 'pulse 1.5s infinite' : 'none'
        }}>
          🔥 {habit.streak || 0} day streak
        </div>

        {/* 7 Day Dots */}
        <div style={{ display: 'flex', gap: '6px' }} title="Last 7 Days Progress">
          {last7Days.map((day, idx) => (
            <div key={idx} style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: day.checked ? (habit.color || 'var(--accent)') : 'var(--border)',
              transition: 'background 0.3s ease'
            }} />
          ))}
        </div>
      </div>

      {/* Action */}
      <button
        onClick={() => onCheckIn && onCheckIn(habit._id)}
        disabled={isCheckedToday}
        className={`btn ${isCheckedToday ? 'btn-ghost' : 'btn-primary'}`}
        style={{
          width: '100%',
          opacity: isCheckedToday ? 0.6 : 1,
          background: isCheckedToday ? 'var(--bg-input)' : (habit.color || 'var(--accent)'),
          color: isCheckedToday ? 'var(--text-muted)' : '#ffffff',
          border: isCheckedToday ? '1px solid var(--border)' : 'none'
        }}
      >
        {isCheckedToday ? '✓ Checked In Today' : '⭐ Check In Today'}
      </button>
    </div>
  );
}
