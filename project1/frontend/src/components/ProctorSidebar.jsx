import { useEffect, useRef } from 'react';

const EVENT_CLASS = {
  tab_switch: 'warn', tab_switch_warning2: 'danger', auto_submit: 'danger',
  face_absent: 'warn', multiple_faces: 'danger', eye_movement: 'warn',
  webcam_denied: 'info', info: 'info'
};

export default function ProctorSidebar({ videoStream, events = [], strikes = 0 }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && videoStream) {
      videoRef.current.srcObject = videoStream;
      videoRef.current.play().catch(() => {});
    }
  }, [videoStream]);

  return (
    <aside className="proctor-sidebar">
      {/* Webcam Feed */}
      <div className="cam-card">
        <div className="cam-label">🎥 LIVE MONITORING</div>
        {videoStream ? (
          <video ref={videoRef} autoPlay playsInline muted className="cam-feed" />
        ) : (
          <div className="cam-placeholder">📷 Camera Unavailable</div>
        )}
        {/* Strike Indicator */}
        <div className="strikes">
          {[0, 1, 2].map(i => (
            <div key={i} className={`strike-dot ${i < strikes ? 'hit' : ''}`} title={`Strike ${i + 1}`} />
          ))}
          <span className="strike-label">{strikes}/3 Strikes</span>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="activity-feed">
        <div className="feed-header">⚡ Activity Feed</div>
        <div className="feed-list">
          {events.length === 0 ? (
            <p className="feed-empty">All clear. Keep focused.</p>
          ) : (
            [...events].reverse().slice(0, 8).map((ev, i) => (
              <div key={i} className={`feed-event ${EVENT_CLASS[ev.type] || 'info'}`}>
                <small className="ev-time">{ev.time || ''}</small>
                <p className="ev-msg">{ev.message}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Rules */}
      <div className="proctor-rules">
        <div className="rules-header">📋 Rules</div>
        <ul>
          <li>✔ Stay in camera view</li>
          <li>✔ Keep eyes on screen</li>
          <li>✔ No tab switching (3 strikes)</li>
          <li>✔ One person only</li>
        </ul>
      </div>
    </aside>
  );
}
