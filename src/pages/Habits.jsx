import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAllHabits, createHabit, checkInHabit, deleteHabit } from '../services/api.js';
import HabitCard from '../components/HabitCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loader from '../components/Loader.jsx';

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('⭐');
  const [color, setColor] = useState('#7c6ff7');
  const [frequency, setFrequency] = useState('daily'); // 'daily' | 'weekly'
  const [showIconPicker, setShowIconPicker] = useState(false);

  const iconsList = ['⭐', '💪', '📚', '💧', '🏃', '🧘', '🎯', '📝', '🌅', '💤', '🍎', '🎨'];
  const colorsList = ['#7c6ff7', '#22d3a5', '#f05252', '#f5a623', '#38bdf8', '#ec4899'];

  const loadHabits = async () => {
    try {
      setLoading(true);
      const res = await getAllHabits();
      setHabits(res.data || []);
    } catch (err) {
      toast.error('Failed to load habits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHabits();
  }, []);

  const handleAddHabit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Habit name is required');
      return;
    }
    try {
      setSubmitting(true);
      const res = await createHabit({
        name: name.trim(),
        description: description.trim(),
        icon,
        color,
        frequency
      });
      setHabits(prev => [res.data, ...prev]);
      setName('');
      setDescription('');
      toast.success('Habit created! Time to build momentum 🔥');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create habit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async (id) => {
    try {
      const res = await checkInHabit(id, 'Checked in from UI');
      setHabits(prev => prev.map(h => h._id === id ? res.data : h));
      toast.success('Streak extended! Keep grinding ⭐');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-in failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteHabit(id);
      setHabits(prev => prev.filter(h => h._id !== id));
      toast.success('Habit deleted');
    } catch (err) {
      toast.error('Failed to delete habit');
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">⭐ Atomic Habit Tracker</h1>
      <p className="page-subtitle">Build high-leverage daily routines to conquer procrastination</p>

      {/* TOP – Create Habit form */}
      <form onSubmit={handleAddHabit} className="card" style={{ marginBottom: '2.5rem', borderTop: '3px solid var(--accent)' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
          + Add New Routine
        </h3>

        <div className="form-group">
          <label className="label">Habit Name *</label>
          <input
            className="input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Deep Work Focus Session 🎯"
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Description / Target (Optional)</label>
          <input
            className="input"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="e.g. 90 minutes of uninterrupted coding flow state"
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
          {/* Icon Picker */}
          <div className="form-group" style={{ marginBottom: 0, position: 'relative' }}>
            <label className="label">Icon</label>
            <button
              type="button"
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="input"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
            >
              <span style={{ fontSize: '1.5rem' }}>{icon}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Change ▼</span>
            </button>

            {showIconPicker && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'var(--bg-card)',
                border: '1px solid var(--accent)',
                borderRadius: '12px',
                padding: '0.75rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(6, 1fr)',
                gap: '0.5rem',
                zIndex: 50,
                boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
              }}>
                {iconsList.map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => { setIcon(emoji); setShowIconPicker(false); }}
                    style={{
                      background: icon === emoji ? 'var(--accent-glow)' : 'transparent',
                      border: icon === emoji ? '1px solid var(--accent)' : 'none',
                      borderRadius: '8px',
                      padding: '8px 0',
                      fontSize: '1.4rem',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Color Picker */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="label">Accent Color</label>
            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', height: '46px' }}>
              {colorsList.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: c,
                    border: color === c ? '3px solid #ffffff' : '2px solid transparent',
                    boxShadow: color === c ? `0 0 12px ${c}` : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Frequency Toggle */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="label">Frequency</label>
            <div style={{ display: 'flex', gap: '0.5rem', height: '46px' }}>
              {['daily', 'weekly'].map(freq => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setFrequency(freq)}
                  style={{
                    flex: 1,
                    borderRadius: '10px',
                    background: frequency === freq ? 'var(--accent)' : 'var(--bg-input)',
                    color: frequency === freq ? '#ffffff' : 'var(--text-secondary)',
                    border: frequency === freq ? 'none' : '1px solid var(--border)',
                    fontWeight: 600,
                    textTransform: 'capitalize',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
          {submitting ? 'Adding Habit... ⏳' : '+ Add Habit'}
        </button>
      </form>

      {/* BELOW – Grid of HabitCard components */}
      <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
        🔥 Active Streaks ({habits.length})
      </h3>

      {loading ? (
        <Loader text="Loading your habits..." />
      ) : habits.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1.25rem' }}>
          {habits.map(h => (
            <HabitCard
              key={h._id}
              habit={h}
              onCheckIn={handleCheckIn}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon="🌱"
          title="No habits tracked yet"
          subtitle="Use the form above to create daily or weekly habits to stay disciplined."
        />
      )}
    </div>
  );
}
