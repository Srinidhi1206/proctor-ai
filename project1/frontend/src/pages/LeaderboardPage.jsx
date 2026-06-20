import { useState, useEffect } from 'react';
import { api } from '../api';

const TOPICS = [
  { key: '', label: 'All Topics' },
  { key: 'dsa', label: '🔤 DSA' }, { key: 'python', label: '🐍 Python' },
  { key: 'java', label: '☕ Java' }, { key: 'cpp', label: '⚙️ C++' },
  { key: 'c', label: '🦾 C' }, { key: 'dp', label: '🫐 DP' },
  { key: 'sql', label: '🗄️ SQL' }, { key: 'aptitude', label: '🧮 Aptitude' },
  { key: 'verbal', label: '📖 Verbal' },
];

export default function LeaderboardPage() {
  const [topic, setTopic] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getLeaderboard(topic).then(r => setEntries(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [topic]);

  const fmtTime = (s) => { if (!s) return '—'; return `${Math.floor(s / 60)}m ${s % 60}s`; };
  const medals = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
  const pct = (e) => Math.round((e.score / e.totalQuestions) * 100);
  const pctCls = (v) => v >= 70 ? 'good' : v >= 40 ? 'warn' : 'danger';

  return (
    <div className="lb-page page-pad">
      <div className="page-header lb-header">
        <div>
          <h1>🏆 Leaderboard</h1>
          <p className="text-muted">Top performers ranked by score, then by fastest time</p>
        </div>
      </div>

      <div className="topic-filters">
        {TOPICS.map(t => (
          <button key={t.key} className={`tf-btn ${topic === t.key ? 'active' : ''}`} onClick={() => setTopic(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? <div className="loader" /> : (
        <div className="lb-board card">
          {entries.length === 0 ? (
            <div className="empty-state">
              <div className="es-icon">🏆</div>
              <h3>No entries yet</h3>
              <p>Be the first! Complete a practice test to appear on the leaderboard.</p>
            </div>
          ) : (
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Rank</th><th>Candidate</th><th>Topic</th><th>Score</th><th>Accuracy</th><th>Time</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => (
                  <tr key={e._id} className={i < 3 ? 'lb-top' : ''}>
                    <td className="lb-rank">{medals(i)}</td>
                    <td>
                      <div className="lb-name">{e.candidateName}</div>
                      {e.candidateEmail && <div className="lb-email text-muted">{e.candidateEmail}</div>}
                    </td>
                    <td><span className="topic-chip">{(e.topic || '').toUpperCase()}</span></td>
                    <td><strong>{e.score}/{e.totalQuestions}</strong></td>
                    <td><span className={`pct-pill ${pctCls(pct(e))}`}>{pct(e)}%</span></td>
                    <td>{fmtTime(e.timeTaken)}</td>
                    <td className="text-muted">{new Date(e.date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
