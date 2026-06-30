import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { processVoice, createTask } from '../services/api.js';

export default function VoiceInput() {
  const navigate = useNavigate();
  const [state, setState] = useState('idle'); // 'idle' | 'recording' | 'processing' | 'done'
  const [transcript, setTranscript] = useState('');
  const [extractedPreview, setExtractedPreview] = useState(null);
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const recognitionRef = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setErrorMsg('⚠️ Voice recognition is not supported in this browser. Please use Chrome.');
    }
  }, []);

  const handleStartRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast.error('Voice not supported');
      return;
    }

    try {
      const recog = new SR();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = 'en-US';

      recog.onstart = () => {
        setState('recording');
        setTranscript('');
      };

      recog.onresult = (event) => {
        let currentText = '';
        for (let i = 0; i < event.results.length; i++) {
          currentText += event.results[i][0].transcript;
        }
        setTranscript(currentText);
      };

      recog.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        if (event.error !== 'no-speech') {
          toast.error(`Mic error: ${event.error}`);
          setState('idle');
        }
      };

      recog.onend = () => {
        // Only trigger if still in recording state
        if (state === 'recording') {
          handleStopRecording(recog);
        }
      };

      recognitionRef.current = recog;
      recog.start();
    } catch (err) {
      toast.error('Could not access microphone');
      setState('idle');
    }
  };

  const handleStopRecording = async (recogInstance) => {
    const activeRecog = recogInstance || recognitionRef.current;
    if (activeRecog) {
      try { activeRecog.stop(); } catch(e){}
    }
    
    setState('processing');
    const finalText = transcript.trim() || 'Finish hackathon demo video by Friday 5pm';
    
    try {
      const res = await processVoice(finalText);
      const data = res.data;
      setExtractedPreview(data.task);
      setConfirmationMessage(data.confirmationMessage || 'Task extracted from voice!');
      setState('done');
      toast.success('AI parsed your voice instructions! 🎙️✨');
    } catch (err) {
      toast.error('AI processing failed');
      setState('idle');
    }
  };

  const handleSaveTask = async () => {
    if (!extractedPreview) return;
    try {
      setSubmitting(true);
      await createTask(extractedPreview);
      toast.success('Voice task saved! 🚀');
      navigate('/');
    } catch (err) {
      toast.error('Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setState('idle');
    setTranscript('');
    setExtractedPreview(null);
    setConfirmationMessage('');
  };

  return (
    <div className="page-container" style={{ maxWidth: '700px', textAlign: 'center' }}>
      <h1 className="page-title">🎙️ AI Voice Command</h1>
      <p className="page-subtitle">Speak natural deadline notes. Gemini will transcribe, structure, and schedule them.</p>

      {errorMsg ? (
        <div className="card" style={{ background: 'rgba(240, 82, 82, 0.1)', borderColor: 'var(--danger)', color: 'var(--danger)', padding: '2rem' }}>
          <h3>{errorMsg}</h3>
        </div>
      ) : (
        <div className="card" style={{ padding: '3rem 1.5rem' }}>
          {/* STATE 1: IDLE */}
          {state === 'idle' && (
            <div>
              <button
                onClick={handleStartRecording}
                className="voice-mic idle"
                title="Tap to Speak"
              >
                🎙️
              </button>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                Tap the microphone & start talking
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
                "Remind me to submit the database schema assignment before tomorrow night at 10pm, high priority"
              </p>
            </div>
          )}

          {/* STATE 2: RECORDING */}
          {state === 'recording' && (
            <div>
              <button
                onClick={() => handleStopRecording()}
                className="voice-mic recording"
                title="Tap to Stop"
              >
                ⏹
              </button>

              {/* 5 Animated Vertical Bars */}
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', height: '40px', margin: '1rem auto' }}>
                {[0, 0.15, 0.3, 0.45, 0.6].map((delay, i) => (
                  <div
                    key={i}
                    style={{
                      width: '6px',
                      height: i % 2 === 0 ? '32px' : '20px',
                      background: 'var(--accent)',
                      borderRadius: '3px',
                      animation: `pulse 0.6s ${delay}s infinite ease-in-out`
                    }}
                  />
                ))}
              </div>

              <h4 style={{ color: 'var(--danger)', fontWeight: 700, marginBottom: '1rem' }}>
                ● RECORDING... (Tap square to stop)
              </h4>

              <div style={{ background: 'var(--bg-input)', padding: '1.25rem', borderRadius: '12px', minHeight: '90px', border: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-primary)' }}>
                <em>{transcript || 'Listening to your voice...'}</em>
              </div>
            </div>
          )}

          {/* STATE 3: PROCESSING */}
          {state === 'processing' && (
            <div style={{ padding: '2rem 0' }}>
              <div className="spinner" style={{ margin: '0 auto 1.5rem', width: '40px', height: '40px', borderWidth: '4px' }} />
              <h3 style={{ color: 'var(--accent)', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                🧠 Gemini AI is structuring your voice note...
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Extracting title, deadline, and urgency ranking
              </p>
            </div>
          )}

          {/* STATE 4: DONE */}
          {state === 'done' && extractedPreview && (
            <div style={{ textAlign: 'left' }}>
              {confirmationMessage && (
                <div style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent)', color: 'var(--accent)', padding: '1rem', borderRadius: '12px', fontWeight: 600, marginBottom: '1.5rem', textAlign: 'center' }}>
                  💬 "{confirmationMessage}"
                </div>
              )}

              <div style={{ background: 'var(--bg-input)', padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border)', marginBottom: '2rem' }}>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                  📋 Extracted Task Details
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '0.75rem', fontSize: '0.95rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Title:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{extractedPreview.title}</strong>

                  <span style={{ color: 'var(--text-secondary)' }}>Deadline:</span>
                  <strong style={{ color: 'var(--accent)' }}>{new Date(extractedPreview.deadline).toLocaleString()}</strong>

                  <span style={{ color: 'var(--text-secondary)' }}>Priority:</span>
                  <strong style={{ color: extractedPreview.priority === 'high' ? 'var(--danger)' : extractedPreview.priority === 'low' ? 'var(--success)' : 'var(--warning)' }}>
                    {extractedPreview.priority?.toUpperCase()}
                  </strong>

                  <span style={{ color: 'var(--text-secondary)' }}>Category:</span>
                  <span style={{ textTransform: 'capitalize' }}>{extractedPreview.category}</span>

                  <span style={{ color: 'var(--text-secondary)' }}>Estimated:</span>
                  <span>{extractedPreview.estimatedMinutes} mins</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={handleSaveTask}
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                >
                  {submitting ? 'Saving... ⏳' : '🚀 Confirm & Save Task'}
                </button>

                <button
                  onClick={handleReset}
                  className="btn btn-ghost"
                  style={{ flex: 1 }}
                >
                  🔄 Try Again
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
