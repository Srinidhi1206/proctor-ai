import { useState, useRef, useEffect } from 'react';
import { api } from '../api';

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hi! I'm the ProctorAssess assistant 👋 Ask me anything — platform help, coding questions, or quick math!" }
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || thinking) return;
    setInput('');
    setMessages(m => [...m, { from: 'user', text }]);
    setThinking(true);
    try {
      const res = await api.aiChat(text);
      setMessages(m => [...m, { from: 'bot', text: res.data.reply }]);
    } catch {
      setMessages(m => [...m, { from: 'bot', text: "Sorry, I couldn't process that. Please try again." }]);
    } finally {
      setThinking(false);
    }
  };

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div className="chatbot-wrap">
      {/* Chat panel */}
      {open && (
        <div className="chatbot-panel">
          <div className="cb-header">
            <div className="chat-header">
              <div className="chat-logo">⬡ TrustHire AI</div>
              <button onClick={() => setOpen(false)}>×</button>
            </div>
          </div>
          <div className="cb-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`cb-msg ${msg.from}`}>
                {msg.from === 'bot' && <div className="cb-avatar">🤖</div>}
                <div className="cb-bubble" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} />
              </div>
            ))}
            {thinking && (
              <div className="cb-msg bot">
                <div className="cb-avatar">🤖</div>
                <div className="cb-bubble typing"><span /><span /><span /></div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="cb-input-row">
            <input
              className="cb-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Ask anything..."
              autoFocus
            />
            <button className="cb-send" onClick={send} disabled={!input.trim() || thinking}>
              ➤
            </button>
          </div>
          <div className="cb-hint">Try: "What is Java?" or "5 * 12"</div>
        </div>
      )}

      {/* Floating bubble */}
      <button className={`chatbot-bubble ${open ? 'active' : ''}`} onClick={() => setOpen(o => !o)} title="AI Assistant">
        {open ? '✕' : '🤖'}
      </button>
    </div>
  );
}
