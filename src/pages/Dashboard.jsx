import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getAllTasks, getTaskStats, prioritizeTasks, extractTask, createTask, toggleComplete, deleteTask } from '../services/api.js';
import TaskCard from '../components/TaskCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loader from '../components/Loader.jsx';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, overdue: 0, completionRate: 0 });
  const [rankedTasks, setRankedTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [reprioritizing, setReprioritizing] = useState(false);
  
  // Tab & Sort State
  const [activeTab, setActiveTab] = useState('All'); // All | Today | Overdue | Completed
  const [sortBy, setSortBy] = useState('deadline'); // deadline | priority

  // Quick Add Modal
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [quickInput, setQuickInput] = useState('');
  const [quickExtracting, setQuickExtracting] = useState(false);
  const [extractedPreview, setExtractedPreview] = useState(null);

  const fetchData = async () => {
    try {
      setLoadingTasks(true);
      const [tasksRes, statsRes] = await Promise.all([
        getAllTasks(),
        getTaskStats()
      ]);
      setTasks(tasksRes.data || []);
      setStats(statsRes.data || { total: 0, completed: 0, overdue: 0, completionRate: 0 });
      
      // Auto initial priority order if incomplete tasks exist
      const incomplete = (tasksRes.data || []).filter(t => !t.completed);
      if (incomplete.length > 0 && rankedTasks.length === 0) {
        handleReprioritize(incomplete);
      }
    } catch (err) {
      toast.error('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoadingTasks(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReprioritize = async (customTasks) => {
    const incomplete = customTasks || tasks.filter(t => !t.completed);
    if (incomplete.length === 0) {
      toast('No pending tasks to rank! 🎉');
      return;
    }
    try {
      setReprioritizing(true);
      const res = await prioritizeTasks(incomplete);
      setRankedTasks(res.data || []);
    } catch (err) {
      toast.error('AI reprioritization failed');
    } finally {
      setReprioritizing(false);
    }
  };

  const handleToggleTask = async (id) => {
    try {
      await toggleComplete(id);
      fetchData();
      toast.success('Task status updated! ✨');
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      setTasks(prev => prev.filter(t => t._id !== id));
      setRankedTasks(prev => prev.filter(r => r.taskId !== id));
      fetchData();
      toast.success('Task deleted');
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  // Quick Add Extract Flow
  const handleQuickExtract = async () => {
    if (!quickInput.trim()) {
      toast.error('Please enter what you need to do');
      return;
    }
    try {
      setQuickExtracting(true);
      const res = await extractTask(quickInput);
      setExtractedPreview(res.data);
      toast.success('AI extracted task details! ✨');
    } catch (err) {
      toast.error('AI extraction failed');
    } finally {
      setQuickExtracting(false);
    }
  };

  const handleSaveExtracted = async () => {
    if (!extractedPreview) return;
    try {
      await createTask(extractedPreview);
      toast.success('Task saved successfully! 🚀');
      setQuickModalOpen(false);
      setQuickInput('');
      setExtractedPreview(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to save extracted task');
    }
  };

  // Filter & Sort Tasks
  const now = new Date();
  const filteredTasks = tasks.filter(t => {
    const due = new Date(t.deadline);
    const diffHours = (due - now) / 3600000;
    
    if (activeTab === 'Today') {
      return !t.completed && diffHours >= -12 && diffHours <= 24;
    }
    if (activeTab === 'Overdue') {
      return !t.completed && due < now;
    }
    if (activeTab === 'Completed') {
      return !!t.completed;
    }
    return true; // All
  }).sort((a, b) => {
    if (sortBy === 'priority') {
      const priMap = { high: 3, medium: 2, low: 1 };
      const diff = (priMap[b.priority] || 2) - (priMap[a.priority] || 2);
      if (diff !== 0) return diff;
    }
    return new Date(a.deadline) - new Date(b.deadline);
  });

  return (
    <div className="page-container">
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ fontSize: '2.2rem', fontWeight: '800', letterSpacing: '-0.035em', background: 'linear-gradient(135deg, var(--text-primary) 30%, var(--accent) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            LifeSync Workspace
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 0, fontSize: '0.975rem', color: 'var(--text-secondary)', fontWeight: '450', letterSpacing: '-0.01em', marginTop: '0.25rem' }}>
            Strategic workflow intelligence and prioritized task execution
          </p>
        </div>
        <Link to="/add" className="btn btn-primary" style={{ boxShadow: '0 4px 14px var(--accent-glow)' }}>
          + Add New Task
        </Link>
      </div>

      {/* SECTION 1 – Stats Bar */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: 'var(--success)' }}>{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: stats.overdue > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{stats.overdue}</div>
          <div className="stat-label">Overdue ⚠️</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: '#38bdf8' }}>{stats.completionRate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
      </div>

      {/* SECTION 2 – AI Priority View */}
      <div className="card" style={{ marginBottom: '2rem', borderTop: '3px solid var(--accent)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Intelligent Priority Engine
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>Optimal execution sequence powered by Gemini AI</p>
          </div>
          <button
            onClick={() => handleReprioritize()}
            disabled={reprioritizing}
            className="btn btn-primary"
            style={{ padding: '0.55rem 1.15rem', fontSize: '0.9rem' }}
          >
            {reprioritizing ? 'Ranking... ⏳' : 'Reprioritize ✨'}
          </button>
        </div>

        {reprioritizing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem 0' }}>
            {[1, 2, 3].map(n => (
              <div key={n} style={{ height: '70px', background: 'var(--bg-input)', borderRadius: '12px', opacity: 0.6, animation: 'pulse 1.2s infinite' }} />
            ))}
          </div>
        ) : rankedTasks.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {rankedTasks.map((item, idx) => {
              const taskObj = tasks.find(t => t._id === item.taskId) || { title: `Task #${idx+1}`, priority: 'medium' };
              return (
                <div key={item.taskId || idx} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: 'var(--bg-input)',
                  borderRadius: '14px',
                  border: '1px solid var(--border)',
                  flexWrap: 'wrap'
                }}>
                  <div style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: idx === 0 ? 'var(--danger)' : idx === 1 ? 'var(--warning)' : 'var(--accent)',
                    color: '#fff',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.95rem'
                  }}>
                    #{item.rank || idx+1}
                  </div>

                  <div style={{ flex: '1 1 220px' }}>
                    <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                      {taskObj.title}
                    </div>
                    <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {item.reason}
                    </div>
                  </div>

                  {/* Urgency Bar */}
                  <div style={{ width: '120px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '3px' }}>
                      <span>Urgency</span>
                      <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{item.urgencyScore}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'var(--bg-card)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${item.urgencyScore || 50}%`,
                        height: '100%',
                        background: idx === 0 ? '#f05252' : '#7c6ff7',
                        borderRadius: '3px'
                      }} />
                    </div>
                  </div>

                  {item.suggestedStartTime && (
                    <div style={{ background: 'var(--accent-glow)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)' }}>
                      ⏰ Start: {item.suggestedStartTime}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="✨"
            title="All caught up!"
            subtitle="You have no urgent incomplete tasks needing AI ordering right now."
          />
        )}
      </div>

      {/* SECTION 3 – Task List */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
          {['All', 'Today', 'Overdue', 'Completed'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`tab ${activeTab === tab ? 'active' : ''}`}
            >
              {tab} {tab === 'Overdue' && stats.overdue > 0 ? `(${stats.overdue})` : ''}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem', borderRadius: '8px' }}
          >
            <option value="deadline">By Deadline</option>
            <option value="priority">By Priority</option>
          </select>
        </div>
      </div>

      {loadingTasks ? (
        <Loader text="Loading your tasks..." />
      ) : filteredTasks.length > 0 ? (
        <div>
          {filteredTasks.map(t => (
            <TaskCard
              key={t._id}
              task={t}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={activeTab === 'Overdue' ? '🎉' : '📋'}
          title={`No ${activeTab.toLowerCase()} tasks found`}
          subtitle={activeTab === 'Overdue' ? 'Great job! You have zero overdue items.' : 'Click below or use the floating + button to add a task.'}
          actionLabel="+ Add Task"
          onAction={() => setQuickModalOpen(true)}
        />
      )}

      {/* SECTION 4 – Floating Quick-Add Button */}
      <button
        onClick={() => setQuickModalOpen(true)}
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'var(--accent)',
          color: '#ffffff',
          fontSize: '2.2rem',
          fontWeight: 300,
          border: 'none',
          boxShadow: '0 8px 25px rgba(124,111,247,0.45)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 90,
          transition: 'transform 0.2s ease'
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        title="Quick AI Task Add"
      >
        +
      </button>

      {/* Modal Overlay */}
      {quickModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              onClick={() => { setQuickModalOpen(false); setExtractedPreview(null); }}
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '1.3rem', cursor: 'pointer' }}
            >
              ✕
            </button>

            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
              ⚡ Last-Minute Task Add
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Type or paste messy notes. AI will extract title, deadline, and priority.
            </p>

            <textarea
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="e.g. Need to finish the OS lab report before Thursday 5pm, takes around 2 hours"
              style={{ minHeight: '110px', marginBottom: '1rem' }}
            />

            {!extractedPreview ? (
              <button
                onClick={handleQuickExtract}
                disabled={quickExtracting}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {quickExtracting ? 'Extracting with Gemini... ⏳' : 'Let AI Extract ✨'}
              </button>
            ) : (
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--accent)' }}>
                <h4 style={{ color: 'var(--accent)', marginBottom: '0.5rem', fontSize: '1rem' }}>✓ AI Extracted Preview</h4>
                <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
                  <div><strong>Title:</strong> {extractedPreview.title}</div>
                  <div><strong>Due:</strong> {new Date(extractedPreview.deadline).toLocaleString()}</div>
                  <div><strong>Priority:</strong> {extractedPreview.priority?.toUpperCase()}</div>
                  <div><strong>Category:</strong> {extractedPreview.category}</div>
                  <div><strong>Estimated:</strong> {extractedPreview.estimatedMinutes} mins</div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={handleSaveExtracted} className="btn btn-primary" style={{ flex: 1 }}>
                    🚀 Save Task
                  </button>
                  <button onClick={() => setExtractedPreview(null)} className="btn btn-ghost">
                    Edit Text
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
