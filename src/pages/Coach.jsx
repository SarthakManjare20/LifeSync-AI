import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAllTasks, getDailyCoaching, generateSchedule } from '../services/api.js';
import ResultBox from '../components/ResultBox.jsx';

export default function Coach() {
  const [tasks, setTasks] = useState([]);
  
  // Coaching Report State
  const [report, setReport] = useState('');
  const [loadingReport, setLoadingReport] = useState(false);
  const [lastGenTime, setLastGenTime] = useState(null);
  const [nowTick, setNowTick] = useState(Date.now());

  // Smart Schedule State
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('21:00');
  const [schedule, setSchedule] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAllTasks();
        const data = res.data || [];
        setTasks(data);
      } catch (err) {
        toast.error('Failed to load tasks for coaching engine');
      }
    };
    load();

    const timer = setInterval(() => setNowTick(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleGenerateReport = async () => {
    try {
      setLoadingReport(true);
      const now = new Date();
      const completedTasks = tasks.filter(t => t.completed);
      const missedTasks = tasks.filter(t => !t.completed && new Date(t.deadline) < now);
      const upcomingTasks = tasks.filter(t => !t.completed && new Date(t.deadline) >= now);

      const res = await getDailyCoaching({
        completedTasks,
        missedTasks,
        upcomingTasks
      });
      setReport(res.data?.result || "Coach report unavailable");
      setLastGenTime(Date.now());
      toast.success("Personalized AI coaching report generated! 🌟");
    } catch (err) {
      toast.error('Failed to generate coaching insights');
    } finally {
      setLoadingReport(false);
    }
  };

  const handleGenerateSchedule = async () => {
    const incomplete = tasks.filter(t => !t.completed);
    if (incomplete.length === 0) {
      toast('No incomplete tasks to schedule! Add some tasks first.');
      return;
    }
    try {
      setLoadingSchedule(true);
      const res = await generateSchedule(incomplete, startTime, endTime);
      setSchedule(res.data || []);
      toast.success('AI crafted your optimal day plan! 📅');
    } catch (err) {
      toast.error('Failed to generate schedule');
    } finally {
      setLoadingSchedule(false);
    }
  };

  // Compute 7-day completion stats
  const last7DaysData = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let maxCount = 1;

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().slice(0, 10);
    
    // Count completed tasks on that day
    const count = tasks.filter(t => {
      if (!t.completed) return false;
      const compDate = t.completedAt ? new Date(t.completedAt) : new Date(t.updatedAt || t.createdAt);
      return compDate.toISOString().slice(0, 10) === dStr;
    }).length;

    if (count > maxCount) maxCount = count;
    last7DaysData.push({
      label: dayNames[d.getDay()],
      dateStr: dStr,
      count
    });
  }

  const getBarColor = (count) => {
    if (count >= 3) return 'var(--success)';
    if (count >= 1) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div className="page-container">
      <h1 className="page-title">🌟 AI Executive Coach</h1>
      <p className="page-subtitle">Personalized psychological guidance & time optimization</p>

      {/* SUB-SECTION 1 – Daily Coaching */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              💬 Daily Coaching Report
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>
              Honest feedback on your velocity, patterns, and motivation
            </p>
          </div>

          <button
            onClick={handleGenerateReport}
            disabled={loadingReport}
            className="btn btn-primary"
          >
            {loadingReport ? 'Coach is Writing... ✍️' : "Generate Today's Report ✨"}
          </button>
        </div>

        {lastGenTime && !loadingReport && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            ⏱ Last generated {Math.max(0, Math.round((nowTick - lastGenTime) / 60000))} minutes ago
          </div>
        )}

        {loadingReport && (
          <div style={{ padding: '2.5rem 0', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Gemini 2.0 Flash is analyzing your habits</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[0, 0.2, 0.4].map((delay, i) => (
                <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', animation: `pulse 0.8s ${delay}s infinite` }} />
              ))}
            </div>
          </div>
        )}

        {!loadingReport && report ? (
          <ResultBox result={report} />
        ) : !loadingReport && (
          <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--bg-input)', borderRadius: '12px', color: 'var(--text-muted)' }}>
            Click the button above to generate today's psychological recap and focus strategy.
          </div>
        )}
      </div>

      {/* SUB-SECTION 2 – Smart Schedule */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
          ⏰ AI Time-Blocked Schedule
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
          Let Gemini distribute your high-priority items and Pomodoro breaks across your available window.
        </p>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '1.5rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: '12px' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '130px', marginBottom: 0 }}>
            <label className="label">Working Hours From:</label>
            <input
              type="time"
              className="input"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ flex: 1, minWidth: '130px', marginBottom: 0 }}>
            <label className="label">Working Hours To:</label>
            <input
              type="time"
              className="input"
              value={endTime}
              onChange={e => setEndTime(e.target.value)}
            />
          </div>

          <button
            onClick={handleGenerateSchedule}
            disabled={loadingSchedule}
            className="btn btn-primary"
            style={{ height: '46px', flex: '1 1 200px' }}
          >
            {loadingSchedule ? 'Crafting Timeline... ⏳' : 'Generate My Schedule ✨'}
          </button>
        </div>

        {loadingSchedule ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {[1, 2, 3, 4].map(n => (
              <div key={n} style={{ height: '54px', background: 'var(--bg-input)', borderRadius: '10px', animation: 'pulse 1s infinite', opacity: 0.5 }} />
            ))}
          </div>
        ) : schedule.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {schedule.map((slot, idx) => {
              const isBreak = slot.type === 'break';
              return (
                <div
                  key={idx}
                  className="schedule-row"
                  style={{
                    background: isBreak ? 'var(--bg-input)' : 'var(--bg-card)',
                    borderLeft: `4px solid ${isBreak ? 'var(--text-muted)' : slot.priority === 'high' ? 'var(--danger)' : slot.priority === 'medium' ? 'var(--warning)' : 'var(--accent)'}`,
                    opacity: isBreak ? 0.8 : 1
                  }}
                >
                  <div className="schedule-time">
                    {slot.startTime} - {slot.endTime}
                  </div>

                  <div style={{ flex: 1, fontWeight: isBreak ? 500 : 600, color: isBreak ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                    {slot.title}
                  </div>

                  <span className="tag" style={{ background: isBreak ? 'transparent' : 'var(--accent-glow)', color: isBreak ? 'var(--text-muted)' : 'var(--accent)' }}>
                    {isBreak ? '☕ Break' : `📌 Task (${slot.priority || 'high'})`}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No schedule generated yet. Set your working hours and click Generate.
          </div>
        )}
      </div>

      {/* SUB-SECTION 3 – 7-Day Stats */}
      <div className="card">
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
          📊 7-Day Velocity Tracker
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '2rem' }}>
          Completed task counts over the last week. Consistency beats cramming!
        </p>

        <div style={{
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'flex-end',
          height: '180px',
          paddingTop: '1rem',
          borderBottom: '1px solid var(--border)',
          gap: '0.5rem'
        }}>
          {last7DaysData.map((d, i) => {
            const heightPercent = Math.max(12, Math.round((d.count / Math.max(4, maxCount)) * 140));
            const color = getBarColor(d.count);

            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: d.count > 0 ? color : 'var(--text-muted)', marginBottom: '6px' }}>
                  {d.count}
                </span>

                <div style={{
                  width: '100%',
                  maxWidth: '38px',
                  height: `${heightPercent}px`,
                  background: color,
                  borderRadius: '6px 6px 0 0',
                  transition: 'height 0.4s ease, background 0.3s ease',
                  boxShadow: d.count >= 3 ? `0 0 12px ${color}66` : 'none'
                }} />

                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px', fontWeight: 600 }}>
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '10px', background: 'var(--success)', borderRadius: '2px' }} /> Peak (3+)</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '10px', background: 'var(--warning)', borderRadius: '2px' }} /> Steady (1-2)</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '10px', background: 'var(--danger)', borderRadius: '2px' }} /> Missed (0)</span>
        </div>
      </div>
    </div>
  );
}
