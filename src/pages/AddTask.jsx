import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { extractTask, createTask } from '../services/api.js';

export default function AddTask() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('ai'); // 'ai' | 'manual'

  // AI Mode State
  const [aiInput, setAiInput] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractedTask, setExtractedTask] = useState(null);

  // Manual Mode Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'medium',
    category: 'study',
    estimatedMinutes: 45,
    tags: []
  });
  const [tagInput, setTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // AI Mode Extract Handler
  const handleExtract = async () => {
    if (!aiInput.trim()) {
      toast.error('Please enter your task notes first');
      return;
    }
    try {
      setExtracting(true);
      const res = await extractTask(aiInput);
      const data = res.data;
      
      // Format deadline for datetime-local if possible
      let localDead = '';
      try {
        const d = new Date(data.deadline || Date.now() + 86400000);
        localDead = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      } catch (e) {
        localDead = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
      }

      setExtractedTask({
        title: data.title || '',
        description: data.description || aiInput,
        deadline: localDead,
        priority: data.priority || 'medium',
        category: data.category || 'study',
        estimatedMinutes: data.estimatedMinutes || 45,
        tags: data.tags || ['ai-extracted']
      });
      toast.success('Gemini extracted task details! Review below ✨');
    } catch (err) {
      toast.error('Failed to extract task details');
    } finally {
      setExtracting(false);
    }
  };

  const handleSaveAiTask = async (e) => {
    e.preventDefault();
    if (!extractedTask?.title || !extractedTask?.deadline) {
      toast.error('Title and Deadline are required');
      return;
    }
    try {
      setSubmitting(true);
      await createTask({
        ...extractedTask,
        deadline: new Date(extractedTask.deadline).toISOString()
      });
      toast.success('Task saved successfully! 🚀');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  // Manual Mode Submit
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.deadline) {
      toast.error('Title and Deadline are required');
      return;
    }
    try {
      setSubmitting(true);
      await createTask({
        ...formData,
        deadline: new Date(formData.deadline).toISOString()
      });
      toast.success('Task created successfully! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.trim().replace(/^#/, '');
      if (val && !formData.tags.includes(val)) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, val] }));
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tagToRemove) }));
  };

  return (
    <div className="page-container" style={{ maxWidth: '750px' }}>
      <h1 className="page-title">⚡ Add New Task</h1>
      <p className="page-subtitle">Add deadlines before they sneak up on you</p>

      {/* Mode Switcher Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.75rem', borderBottom: '1px solid var(--border)' }}>
        <button
          onClick={() => setMode('ai')}
          style={{
            background: mode === 'ai' ? 'var(--accent-glow)' : 'transparent',
            border: 'none',
            borderBottom: mode === 'ai' ? '2px solid var(--accent)' : '2px solid transparent',
            color: mode === 'ai' ? 'var(--accent)' : 'var(--text-secondary)',
            padding: '0.75rem 1.5rem',
            fontWeight: 700,
            fontSize: '1rem',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            borderRadius: '10px 10px 0 0'
          }}
        >
          ✨ AI Mode (Natural English)
        </button>

        <button
          onClick={() => setMode('manual')}
          style={{
            background: mode === 'manual' ? 'var(--accent-glow)' : 'transparent',
            border: 'none',
            borderBottom: mode === 'manual' ? '2px solid var(--accent)' : '2px solid transparent',
            color: mode === 'manual' ? 'var(--accent)' : 'var(--text-secondary)',
            padding: '0.75rem 1.5rem',
            fontWeight: 700,
            fontSize: '1rem',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            borderRadius: '10px 10px 0 0'
          }}
        >
          📝 Manual Mode
        </button>
      </div>

      {/* AI Mode Tab Content */}
      {mode === 'ai' && (
        <div className="card">
          <div className="form-group">
            <label className="label">Brain Dump Your To-Dos (Plain English)</label>
            <textarea
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="e.g. Submit the ML assignment by Friday night at 11pm, will take around 3 hours to finish debugging. Also need exam prep."
              style={{ minHeight: '140px', fontSize: '1.05rem' }}
            />
          </div>

          <button
            onClick={handleExtract}
            disabled={extracting}
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: extractedTask ? '2rem' : 0 }}
          >
            {extracting ? 'Gemini AI is Extracting Details... ⏳' : 'Extract with AI ✨'}
          </button>

          {/* Editable Preview Card */}
          {extractedTask && (
            <form onSubmit={handleSaveAiTask} style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px dashed var(--accent)' }}>
              <h3 style={{ color: 'var(--accent)', marginBottom: '1.25rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                ✓ Review Extracted Task
              </h3>

              <div className="form-group">
                <label className="label">Task Title *</label>
                <input
                  className="input"
                  value={extractedTask.title}
                  onChange={e => setExtractedTask({ ...extractedTask, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="label">Description / Notes</label>
                <textarea
                  value={extractedTask.description}
                  onChange={e => setExtractedTask({ ...extractedTask, description: e.target.value })}
                  style={{ minHeight: '80px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="label">Deadline Date & Time *</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={extractedTask.deadline}
                    onChange={e => setExtractedTask({ ...extractedTask, deadline: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="label">Estimated Minutes</label>
                  <input
                    type="number"
                    className="input"
                    value={extractedTask.estimatedMinutes}
                    onChange={e => setExtractedTask({ ...extractedTask, estimatedMinutes: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="label">Priority Level</label>
                  <select
                    value={extractedTask.priority}
                    onChange={e => setExtractedTask({ ...extractedTask, priority: e.target.value })}
                  >
                    <option value="high">🔴 High Urgency</option>
                    <option value="medium">🟡 Medium Urgency</option>
                    <option value="low">🟢 Low Urgency</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="label">Category</label>
                  <select
                    value={extractedTask.category}
                    onChange={e => setExtractedTask({ ...extractedTask, category: e.target.value })}
                  >
                    <option value="study">📚 Study / Exams</option>
                    <option value="work">💼 Work / Projects</option>
                    <option value="personal">🏠 Personal</option>
                    <option value="health">💪 Health & Fitness</option>
                    <option value="other">📌 Other</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
                {submitting ? 'Saving... ⏳' : '🚀 Save AI Extracted Task'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Manual Mode Tab Content */}
      {mode === 'manual' && (
        <form onSubmit={handleManualSubmit} className="card">
          <div className="form-group">
            <label className="label">Task Title *</label>
            <input
              className="input"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Record 2-minute demo video for Hackathon"
              required
            />
          </div>

          <div className="form-group">
            <label className="label">Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Add key bullet points or grading rubrics..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="label">Deadline *</label>
              <input
                type="datetime-local"
                className="input"
                value={formData.deadline}
                onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Estimated Time (minutes)</label>
              <input
                type="number"
                className="input"
                value={formData.estimatedMinutes}
                onChange={e => setFormData({ ...formData, estimatedMinutes: Number(e.target.value) })}
                min="5"
                step="5"
              />
            </div>
          </div>

          {/* Styled Radio Priority Buttons */}
          <div className="form-group">
            <label className="label">Priority Level</label>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {[
                { val: 'high', label: '🔴 High', color: '#f05252' },
                { val: 'medium', label: '🟡 Medium', color: '#f5a623' },
                { val: 'low', label: '🟢 Low', color: '#22d3a5' }
              ].map(item => {
                const selected = formData.priority === item.val;
                return (
                  <label
                    key={item.val}
                    style={{
                      flex: 1,
                      minWidth: '110px',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      background: selected ? `${item.color}22` : 'var(--bg-input)',
                      border: selected ? `2px solid ${item.color}` : '1.5px solid var(--border)',
                      color: selected ? item.color : 'var(--text-secondary)',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={item.val}
                      checked={selected}
                      onChange={e => setFormData({ ...formData, priority: e.target.value })}
                      style={{ display: 'none' }}
                    />
                    {item.label}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="label">Category</label>
            <select
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="study">📚 Study / Assignments</option>
              <option value="work">💼 Work / Hackathon</option>
              <option value="personal">🏠 Personal</option>
              <option value="health">💪 Health & Hydration</option>
              <option value="other">📌 Other</option>
            </select>
          </div>

          {/* Tags Input */}
          <div className="form-group">
            <label className="label">Tags (Type and press Enter)</label>
            <input
              className="input"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="e.g. hackathon, urgent, python"
            />
            {formData.tags.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.65rem' }}>
                {formData.tags.map((t, idx) => (
                  <span key={idx} className="tag" style={{ background: 'var(--accent-glow)', borderColor: 'var(--accent)', color: 'var(--accent)', padding: '4px 10px', fontSize: '0.8rem' }}>
                    #{t}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 800 }}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            {submitting ? 'Creating... ⏳' : '✓ Save Manual Task'}
          </button>
        </form>
      )}
    </div>
  );
}
