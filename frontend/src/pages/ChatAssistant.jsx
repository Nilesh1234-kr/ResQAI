import { useState, useRef, useEffect } from 'react';
import {
  Send, Bot, User, Loader2, Zap, AlertTriangle, Navigation,
  Stethoscope, Home, Users, Truck, Shield, RefreshCw
} from 'lucide-react';

/* Quick-action prompts — India specific */
const QUICK_PROMPTS = [
  { icon: <AlertTriangle size={15}/>, label: 'Report a Flood',       text: 'There is severe flooding in my area. I need immediate help.' },
  { icon: <Navigation size={15}/>,   label: 'Find Safe Route',       text: 'What is the safest evacuation route from my location?' },
  { icon: <Stethoscope size={15}/>,  label: 'Nearest Hospital',      text: 'I need the nearest hospital with available emergency beds.' },
  { icon: <Home size={15}/>,         label: 'Find Shelter',          text: 'Where is the nearest government shelter or relief camp?' },
  { icon: <Users size={15}/>,        label: 'Missing Person',        text: 'I want to report a missing person after the disaster.' },
  { icon: <Truck size={15}/>,        label: 'NDRF Contact',          text: 'How do I contact NDRF or local rescue teams?' },
  { icon: <Shield size={15}/>,       label: 'Safety Guidelines',     text: 'What safety precautions should I take during a cyclone?' },
  { icon: <Zap size={15}/>,          label: 'Cyclone Warning',       text: 'There is a cyclone warning in Odisha. What should I do?' },
];

const AGENT_LABELS = {
  incident_detector: '🔍 Incident Detector',
  risk_predictor:    '📊 Risk Predictor',
  alert_generator:   '📢 Alert Generator',
  evacuation_router: '🗺️ Evacuation Router',
  medical_assistant: '🏥 Medical Assistant',
  shelter_relief_agent: '🏠 Shelter & Relief',
  resource_tracker:  '📦 Resource Tracker',
  missing_person_finder: '👤 Missing Person Finder',
};

const ChatAssistant = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `🙏 **Namaste!** I am **ResQAI**, India's AI-powered Emergency Response Assistant.\n\nI can help you with:\n• 🚨 Reporting disasters (floods, cyclones, earthquakes)\n• 🗺️ Finding safe evacuation routes\n• 🏥 Locating hospitals & ambulances\n• 🏠 Finding government shelters & relief camps\n• 👤 Reporting or finding missing persons\n• 📢 Emergency alerts & safety guidance\n\nCall **112** for any immediate emergency. How can I help you stay safe? 🇮🇳`,
      agent: null,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput]       = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `india-session-${Date.now()}`);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const userMessage = (text || input).trim();
    if (!userMessage || isLoading) return;
    setInput('');
    const ts = new Date();
    setMessages(prev => [...prev, { role: 'user', content: userMessage, timestamp: ts }]);
    setIsLoading(true);
    inputRef.current?.focus();

    try {
      // Create/ensure ADK session exists
      await fetch(`http://localhost:8000/apps/app/users/india-user/sessions/${sessionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: {} }),
      }).catch(() => {});

      // Use ADK SSE streaming endpoint
      const response = await fetch('http://localhost:8000/run_sse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app_name: 'app',
          user_id: 'india-user',
          session_id: sessionId,
          new_message: { role: 'user', parts: [{ text: userMessage }] },
          streaming: true,
        }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let agentName = null;
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6));
            if (event.author && event.author !== 'root_agent') agentName = event.author;
            if (event.content?.parts) {
              for (const part of event.content.parts) {
                if (typeof part.text === 'string') fullText += part.text;
              }
            }
          } catch { /* skip malformed lines */ }
        }
      }

      const replyText = fullText.trim() ||
        "🙏 I'm ready to assist! Please describe your emergency or ask about shelters, hospitals, evacuation routes, or resources in India.";
      setMessages(prev => [...prev, { role: 'assistant', content: replyText, agent: agentName, timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Connection error. The AI server may not be running locally. For immediate emergencies please call **112** (National Emergency) or **108** (Ambulance).',
        agent: null,
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };


  const handleSubmit = (e) => { e.preventDefault(); sendMessage(); };

  const formatContent = (text) =>
    text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');

  const formatTime = (d) =>
    d?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const clearChat = () => setMessages([messages[0]]);

  return (
    <div className="chat-page">
      {/* ── Left Panel: Quick Actions ── */}
      <aside className="chat-sidebar">
        <div className="chat-sidebar-title">
          <Zap size={16}/> Quick Actions
        </div>
        <div className="quick-prompts">
          {QUICK_PROMPTS.map((qp, i) => (
            <button key={i} className="qp-btn" onClick={() => sendMessage(qp.text)}>
              {qp.icon}
              <span>{qp.label}</span>
            </button>
          ))}
        </div>

        <div className="chat-sidebar-divider" />
        <div className="chat-sidebar-title"><Shield size={16}/> India Emergency</div>
        <div className="emergency-numbers-list">
          {[
            { num: '112', label: 'National Emergency', color: 'red'    },
            { num: '108', label: 'Ambulance',          color: 'green'  },
            { num: '100', label: 'Police',             color: 'blue'   },
            { num: '101', label: 'Fire & Rescue',      color: 'orange' },
            { num: '1078', label: 'NDMA Helpline',     color: 'purple' },
            { num: '1070', label: 'Flood Helpline',    color: 'cyan'   },
          ].map(n => (
            <a key={n.num} href={`tel:${n.num}`} className={`en-chip en-${n.color}`}>
              <span className="en-num">{n.num}</span>
              <span className="en-label">{n.label}</span>
            </a>
          ))}
        </div>

        <div className="chat-sidebar-divider" />
        <button className="clear-chat-btn" onClick={clearChat}>
          <RefreshCw size={14}/> Clear Chat
        </button>
      </aside>

      {/* ── Main Chat ── */}
      <div className="chat-main">
        <div className="chat-topbar">
          <div className="chat-topbar-left">
            <div className="bot-avatar-lg"><Bot size={22}/></div>
            <div>
              <h2 className="chat-title">ResQAI Emergency Assistant</h2>
              <p className="chat-subtitle">
                <span className="online-dot" /> Multi-Agent AI System · India Emergency Network
              </p>
            </div>
          </div>
          <div className="chat-topbar-right">
            <span className="agent-info-badge">🇮🇳 India Ready</span>
          </div>
        </div>

        <div className="chat-messages-area">
          {messages.map((msg, idx) => (
            <div key={idx} className={`msg-row ${msg.role}`}>
              {msg.role === 'assistant' && (
                <div className="msg-avatar bot-av"><Bot size={18}/></div>
              )}
              <div className="msg-col">
                {msg.role === 'assistant' && msg.agent && (
                  <div className="agent-label">{AGENT_LABELS[msg.agent] || msg.agent}</div>
                )}
                <div className={`msg-bubble ${msg.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                  <div dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }} />
                </div>
                <div className="msg-time">{formatTime(msg.timestamp)}</div>
              </div>
              {msg.role === 'user' && (
                <div className="msg-avatar user-av"><User size={18}/></div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="msg-row assistant">
              <div className="msg-avatar bot-av"><Bot size={18}/></div>
              <div className="msg-col">
                <div className="agent-label">🤖 Processing your request...</div>
                <div className="msg-bubble bot-bubble typing-dots">
                  <span/><span/><span/>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-row" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Describe your emergency or ask anything… (e.g. flood in Mumbai, find hospital)"
            disabled={isLoading}
            className="chat-text-input"
          />
          <button type="submit" disabled={isLoading || !input.trim()} className="chat-send-btn">
            {isLoading ? <Loader2 size={20} className="spinner"/> : <Send size={20}/>}
          </button>
        </form>
        <p className="chat-disclaimer">ResQAI provides AI guidance only. For life-threatening emergencies always call <strong>112</strong>.</p>
      </div>
    </div>
  );
};

export default ChatAssistant;
