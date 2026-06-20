const TYPE_ICONS = {
  tab_switch: '⚠️', tab_switch_warning2: '🚨', auto_submit: '🛑',
  face_absent: '👤', multiple_faces: '👥', eye_movement: '👁️',
  test_start: '▶️', test_end: '✅', webcam_denied: '📷', info: 'ℹ️', auto_submit_trigger: '🛑'
};

const TYPE_CLASS = {
  tab_switch: 'warn', tab_switch_warning2: 'danger', auto_submit: 'danger',
  face_absent: 'warn', multiple_faces: 'danger', eye_movement: 'warn',
  test_start: 'success', test_end: 'success', info: 'info', webcam_denied: 'info'
};

export default function SessionReplay({ events = [] }) {
  if (!events || events.length === 0) {
    return <div className="replay-empty">No session events recorded.</div>;
  }

  return (
    <div className="session-replay">
      <h4>📼 Session Replay Timeline</h4>
      <div className="timeline">
        {events.map((ev, i) => (
          <div key={i} className={`timeline-item ${TYPE_CLASS[ev.type] || 'info'}`}>
            <div className="tl-time">{ev.time}</div>
            <div className="tl-dot" />
            <div className="tl-content">
              <span className="tl-icon">{TYPE_ICONS[ev.type] || '•'}</span>
              <span className="tl-msg">{ev.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
