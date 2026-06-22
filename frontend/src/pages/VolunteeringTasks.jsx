import { useState } from 'react';
import { Heart, MapPin, Clock, CheckCircle, Plus, X, Send, Users, Zap, Star } from 'lucide-react';

const SAMPLE_TASKS = [
  { id: 1, title: 'Food Distribution at BKC Relief Camp', category: 'Food & Water', location: 'BKC, Mumbai', state: 'Maharashtra', disaster: 'Flood', urgency: 'Critical', volunteers_needed: 15, volunteers_joined: 9, deadline: 'Today 6 PM', status: 'Open', org: 'Goonj NGO' },
  { id: 2, title: 'Debris Clearance at NH-16 Odisha', category: 'Rescue & Clearance', location: 'Puri, Odisha', state: 'Odisha', disaster: 'Cyclone', urgency: 'High', volunteers_needed: 20, volunteers_joined: 20, deadline: 'Today 4 PM', status: 'Full', org: 'ODRAF' },
  { id: 3, title: 'Medical Aid Camp Support', category: 'Medical', location: 'Kalinga Hospital, Bhubaneswar', state: 'Odisha', disaster: 'Cyclone', urgency: 'High', volunteers_needed: 10, volunteers_joined: 6, deadline: 'Tomorrow 9 AM', status: 'Open', org: 'Red Cross India' },
  { id: 4, title: 'Elderly Evacuation Assistance', category: 'Evacuation', location: 'Uttarkashi, Uttarakhand', state: 'Uttarakhand', disaster: 'Landslide', urgency: 'Critical', volunteers_needed: 8, volunteers_joined: 3, deadline: 'Today 8 PM', status: 'Open', org: 'NDRF' },
  { id: 5, title: 'Helpline Call Centre Support', category: 'Communication', location: 'Remote / Work from Home', state: 'All India', disaster: 'General', urgency: 'Medium', volunteers_needed: 25, volunteers_joined: 12, deadline: '3 Days', status: 'Open', org: 'NDMA' },
  { id: 6, title: 'Water Purification Distribution', category: 'Food & Water', location: 'Rohini, Delhi', state: 'Delhi', disaster: 'Heatwave', urgency: 'Medium', volunteers_needed: 12, volunteers_joined: 7, deadline: 'Tomorrow 11 AM', status: 'Open', org: 'WaterAid India' },
];

const CATEGORIES = ['All', 'Food & Water', 'Medical', 'Rescue & Clearance', 'Evacuation', 'Communication'];
const EMPTY_FORM = { title: '', category: 'Food & Water', location: '', state: '', disaster: '', urgency: 'High', volunteers_needed: '', deadline: '', org: '', description: '' };
const STATES = ['Maharashtra', 'Odisha', 'Delhi', 'Uttarakhand', 'Kerala', 'Gujarat', 'Tamil Nadu', 'West Bengal', 'Bihar', 'All India'];

const urgencyColor = u => ({ Critical: 'red', High: 'orange', Medium: 'yellow', Low: 'green' }[u] || 'gray');
const categoryIcon = c => ({ 'Food & Water': '🍱', 'Medical': '🏥', 'Rescue & Clearance': '🚨', 'Evacuation': '🚌', 'Communication': '📞' }[c] || '🤝');

const VolunteeringTasks = () => {
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  const [catFilter, setCatFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [joinedTasks, setJoinedTasks] = useState(new Set());

  const filtered = catFilter === 'All' ? tasks : tasks.filter(t => t.category === catFilter);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleJoin = (id) => {
    if (joinedTasks.has(id)) return;
    setJoinedTasks(prev => new Set([...prev, id]));
    setTasks(prev => prev.map(t => t.id === id ? { ...t, volunteers_joined: t.volunteers_joined + 1 } : t));
  };

  const handleSubmit = e => {
    e.preventDefault();
    const newTask = {
      id: Date.now(), ...form,
      volunteers_needed: parseInt(form.volunteers_needed) || 5,
      volunteers_joined: 0, status: 'Open',
    };
    setTasks(prev => [newTask, ...prev]);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setShowForm(false); setForm(EMPTY_FORM); }, 3000);
  };

  return (
    <div className="vol-page">
      {/* Header */}
      <div className="mp-header">
        <div>
          <h1 className="mp-title"><Heart size={28} color="#ef4444"/> Volunteering Tasks</h1>
          <p className="mp-subtitle">India Disaster Relief — Join ground operations and help save lives 🇮🇳</p>
        </div>
        <button className="mp-report-btn" onClick={() => setShowForm(true)}>
          <Plus size={18}/> Post a Task
        </button>
      </div>

      {/* KPI */}
      <div className="kpi-row">
        {[
          { label: 'Open Tasks', value: tasks.filter(t => t.status === 'Open').length, color: 'green', icon: <Zap size={20}/> },
          { label: 'Critical', value: tasks.filter(t => t.urgency === 'Critical').length, color: 'red', icon: <Star size={20}/> },
          { label: 'Volunteers Needed', value: tasks.reduce((a, t) => a + Math.max(0, t.volunteers_needed - t.volunteers_joined), 0), color: 'orange', icon: <Users size={20}/> },
          { label: 'You Joined', value: joinedTasks.size, color: 'blue', icon: <Heart size={20}/> },
        ].map((k, i) => (
          <div key={i} className={`kpi-card kpi-${k.color}`}>
            <div className={`kpi-icon kpi-icon-${k.color}`}>{k.icon}</div>
            <div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div>
          </div>
        ))}
      </div>

      {/* Category Filter */}
      <div className="smh-filters">
        {CATEGORIES.map(c => (
          <button key={c} className={`dash-tab ${catFilter === c ? 'active' : ''}`} onClick={() => setCatFilter(c)}>{categoryIcon(c)} {c}</button>
        ))}
      </div>

      {/* Task Cards */}
      <div className="vol-grid">
        {filtered.map(t => {
          const pct = Math.min(100, Math.round((t.volunteers_joined / t.volunteers_needed) * 100));
          const isFull = t.status === 'Full' || t.volunteers_joined >= t.volunteers_needed;
          const joined = joinedTasks.has(t.id);
          return (
            <div key={t.id} className={`vol-card ${isFull ? 'vol-card-full' : ''}`}>
              <div className="vol-card-top">
                <span className="vol-cat-badge">{categoryIcon(t.category)} {t.category}</span>
                <span className={`smh-urgency smh-u-${urgencyColor(t.urgency)}`}>{t.urgency}</span>
              </div>
              <h3 className="vol-title">{t.title}</h3>
              <div className="vol-org">🏢 {t.org}</div>
              <div className="vol-meta">
                <span><MapPin size={12}/> {t.location}</span>
                <span>🇮🇳 {t.state}</span>
              </div>
              <div className="vol-deadline"><Clock size={12}/> Deadline: {t.deadline}</div>
              {t.disaster !== 'General' && <div className="vol-disaster">{t.disaster}</div>}

              {/* Progress */}
              <div className="vol-progress-section">
                <div className="sdc-cap-row">
                  <span className="sdc-cap-label">Volunteers</span>
                  <span className={`sdc-cap-pct ${isFull ? 'pct-critical' : 'pct-safe'}`}>
                    {t.volunteers_joined}/{t.volunteers_needed}
                  </span>
                </div>
                <div className="sdc-bar">
                  <div className={`sdc-fill ${isFull ? 'fill-red' : 'fill-green'}`} style={{ width: `${pct}%` }}/>
                </div>
              </div>

              {isFull ? (
                <div className="vol-full-badge"><CheckCircle size={14}/> Task Full</div>
              ) : joined ? (
                <div className="vol-joined-badge"><CheckCircle size={14}/> You've Joined!</div>
              ) : (
                <button className="smh-match-btn vol-join-btn" onClick={() => handleJoin(t.id)}>
                  <Heart size={14}/> Join as Volunteer
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Post Task Modal */}
      {showForm && (
        <div className="mp-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2><Heart size={22}/> Post a Volunteer Task</h2>
              <button className="mp-close" onClick={() => setShowForm(false)}><X size={22}/></button>
            </div>
            {submitted ? (
              <div className="mp-success">
                <CheckCircle size={52} color="#22c55e"/>
                <h3>Task Posted!</h3>
                <p>Your volunteer task has been published to the India Disaster Relief network.</p>
              </div>
            ) : (
              <form className="mp-form" onSubmit={handleSubmit}>
                <div className="mp-form-section">Task Information</div>
                <div className="mp-field"><label>Task Title *</label><input name="title" required placeholder="e.g. Food Distribution at Relief Camp" value={form.title} onChange={handleChange}/></div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Category *</label>
                    <select name="category" value={form.category} onChange={handleChange}>
                      {CATEGORIES.slice(1).map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="mp-field">
                    <label>Urgency *</label>
                    <select name="urgency" value={form.urgency} onChange={handleChange}>
                      <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                    </select>
                  </div>
                </div>
                <div className="mp-form-section">Location & Organisation</div>
                <div className="mp-form-row">
                  <div className="mp-field"><label>Location *</label><input name="location" required placeholder="e.g. BKC, Mumbai" value={form.location} onChange={handleChange}/></div>
                  <div className="mp-field">
                    <label>State *</label>
                    <select name="state" value={form.state} onChange={handleChange}>
                      <option value="">Select State</option>
                      {STATES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field"><label>Organisation *</label><input name="org" required placeholder="e.g. Goonj NGO, NDRF" value={form.org} onChange={handleChange}/></div>
                  <div className="mp-field">
                    <label>Disaster Type</label>
                    <select name="disaster" value={form.disaster} onChange={handleChange}>
                      <option value="">Select Type</option>
                      <option>Flood</option><option>Cyclone</option><option>Earthquake</option><option>Landslide</option><option>Heatwave</option><option>General</option>
                    </select>
                  </div>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field"><label>Volunteers Needed *</label><input name="volunteers_needed" required type="number" min="1" placeholder="e.g. 15" value={form.volunteers_needed} onChange={handleChange}/></div>
                  <div className="mp-field"><label>Deadline *</label><input name="deadline" required placeholder="e.g. Today 6 PM" value={form.deadline} onChange={handleChange}/></div>
                </div>
                <div className="mp-field"><label>Task Description</label><textarea name="description" rows={2} placeholder="Describe what volunteers will be doing…" value={form.description} onChange={handleChange}/></div>
                <div className="mp-form-actions">
                  <button type="button" className="mp-btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="mp-btn-submit"><Send size={16}/> Post Task</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteeringTasks;
