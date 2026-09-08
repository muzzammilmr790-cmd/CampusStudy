import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Bell, Volume2, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

const MODE_TIMES: Record<TimerMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60
};

export const PomodoroTimer: React.FC = () => {
  const { showToast } = useToast();
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(MODE_TIMES.focus);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionsCompleted, setSessionsCompleted] = useState<number>(2);

  const timerRef = useRef<number | null>(null);

  // Play synthetic pleasant chime via Web Audio API (zero external asset dependency)
  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch {
      // AudioContext fallback
    }
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            playChime();
            if (mode === 'focus') {
              setSessionsCompleted((s) => s + 1);
              showToast('Focus Interval Finished!', 'Great work! Take a 5-minute breather.', 'success');
              setMode('shortBreak');
              return MODE_TIMES.shortBreak;
            } else {
              showToast('Break Finished!', 'Ready for another focused sprint?', 'info');
              setMode('focus');
              return MODE_TIMES.focus;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode]);

  const switchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(MODE_TIMES[newMode]);
  };

  const toggleStartPause = () => {
    setIsRunning(!isRunning);
    if (!isRunning) {
      showToast('Pomodoro Timer Started', `${mode === 'focus' ? 'Focus Interval' : 'Break Time'} in progress`);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(MODE_TIMES[mode]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTime = MODE_TIMES[mode];
  const progressPercent = ((totalTime - timeLeft) / totalTime) * 100;
  const strokeDashoffset = 283 - (283 * progressPercent) / 100;

  return (
    <div
      className="glass-card"
      style={{
        padding: '1.75rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        position: 'relative'
      }}
    >
      {/* Mode Selection Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.4rem',
          padding: '0.3rem',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--bg-tertiary)',
          marginBottom: '1.5rem'
        }}
      >
        <button
          onClick={() => switchMode('focus')}
          style={{
            padding: '0.4rem 0.9rem',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: mode === 'focus' ? '#ffffff' : 'var(--text-secondary)',
            backgroundColor: mode === 'focus' ? 'var(--accent-primary)' : 'transparent',
            transition: 'all var(--transition-fast)'
          }}
        >
          25m Focus
        </button>
        <button
          onClick={() => switchMode('shortBreak')}
          style={{
            padding: '0.4rem 0.9rem',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: mode === 'shortBreak' ? '#ffffff' : 'var(--text-secondary)',
            backgroundColor: mode === 'shortBreak' ? 'var(--accent-secondary)' : 'transparent',
            transition: 'all var(--transition-fast)'
          }}
        >
          5m Short Break
        </button>
        <button
          onClick={() => switchMode('longBreak')}
          style={{
            padding: '0.4rem 0.9rem',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: mode === 'longBreak' ? '#ffffff' : 'var(--text-secondary)',
            backgroundColor: mode === 'longBreak' ? 'var(--accent-emerald)' : 'transparent',
            transition: 'all var(--transition-fast)'
          }}
        >
          15m Long Break
        </button>
      </div>

      {/* Circular Progress Ring */}
      <div style={{ position: 'relative', width: '180px', height: '180px', marginBottom: '1.25rem' }}>
        <svg width="180" height="180" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="6"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={mode === 'focus' ? 'var(--accent-primary)' : mode === 'shortBreak' ? 'var(--accent-secondary)' : 'var(--accent-emerald)'}
            strokeWidth="6"
            strokeDasharray="283"
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>

        {/* Center Countdown Display */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <span style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-0.03em', fontFamily: 'JetBrains Mono, monospace' }}>
            {formatTime(timeLeft)}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            {mode === 'focus' ? 'Group Sprint' : 'Rest Period'}
          </span>
        </div>
      </div>

      {/* Control Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
        <button
          onClick={handleReset}
          className="btn btn-secondary"
          style={{ width: '42px', height: '42px', borderRadius: '50%', padding: 0 }}
          aria-label="Reset Timer"
          title="Reset"
        >
          <RotateCcw size={18} />
        </button>

        <button
          onClick={toggleStartPause}
          className="btn btn-primary btn-lg"
          style={{
            minWidth: '130px',
            padding: '0.75rem 1.5rem',
            borderRadius: 'var(--radius-full)',
            boxShadow: 'var(--shadow-glow)'
          }}
        >
          {isRunning ? (
            <>
              <Pause size={18} /> Pause
            </>
          ) : (
            <>
              <Play size={18} /> Start
            </>
          )}
        </button>

        <button
          onClick={() => {
            playChime();
            showToast('Chime tested', 'Sound plays when timer expires', 'info');
          }}
          className="btn btn-secondary"
          style={{ width: '42px', height: '42px', borderRadius: '50%', padding: 0 }}
          aria-label="Test Bell Chime"
          title="Test Bell Sound"
        >
          <Bell size={18} />
        </button>
      </div>

      {/* Session Progress Tally */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.85rem',
          color: 'var(--text-secondary)'
        }}
      >
        <CheckCircle2 size={16} color="var(--accent-emerald)" />
        <span>
          Sessions Finished Today: <strong style={{ color: 'var(--text-primary)' }}>{sessionsCompleted}</strong> (1.2 hrs focus)
        </span>
      </div>
    </div>
  );
};
