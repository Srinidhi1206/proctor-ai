import { useState, useEffect, useCallback } from 'react';

export default function Timer({ durationMinutes, onExpire }) {
  const total = durationMinutes * 60;
  const [remaining, setRemaining] = useState(total);

  const fmt = useCallback((secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  }, []);

  useEffect(() => {
    if (remaining <= 0) { onExpire && onExpire(); return; }
    const id = setTimeout(() => setRemaining(r => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, onExpire]);

  const pct = (remaining / total) * 100;
  const color = pct > 50 ? '#10b981' : pct > 20 ? '#f59e0b' : '#ef4444';

  return (
    <div className="timer-box">
      <div className="timer-label">Time Remaining</div>
      <div className="timer-display" style={{ color }}>
        {fmt(remaining)}
      </div>
      <div className="timer-bar-wrap">
        <div className="timer-bar" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
