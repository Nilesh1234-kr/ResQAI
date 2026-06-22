import { useState } from 'react';
import { Shield, CheckCircle, AlertTriangle, Search, UserPlus, X, Send, Phone, MapPin, Clock } from 'lucide-react';

const SAMPLE_REGISTRY = [
  { id: 1, name: 'Ramesh Kumar', age: 45, state: 'Maharashtra', location: 'Andheri, Mumbai', status: 'Safe', contact: '+91-98201-11234', disaster: 'Flood', updatedAt: '10 min ago' },
  { id: 2, name: 'Priya Sharma', age: 28, state: 'Odisha', location: 'Puri Sea Shore', status: 'Safe', contact: '+91-94301-55678', disaster: 'Cyclone', updatedAt: '25 min ago' },
  { id: 3, name: 'Mohammed Anwar', age: 62, state: 'Uttarakhand', location: 'Uttarkashi', status: 'Unknown', contact: '+91-97110-99001', disaster: 'Landslide', updatedAt: '1h ago' },
  { id: 4, name: 'Savitri Devi', age: 35, state: 'Delhi', location: 'Rohini Sector 10', status: 'Safe', contact: '+91-99000-44321', disaster: 'Heatwave', updatedAt: '2h ago' },
  { id: 5, name: 'Arun Patel', age: 52, state: 'Gujarat', location: 'Surat Old City', status: 'Needs Help', contact: '+91-96321-77890', disaster: 'Flood', updatedAt: '45 min ago' },
];

const STATUS_OPTIONS = ['All', 'Safe', 'Unknown', 'Needs Help'];
const STATES = ['All States', 'Maharashtra', 'Odisha', 'Delhi', 'Uttarakhand', 'Kerala', 'Gujarat', 'Tamil Nadu', 'West Bengal', 'Bihar'];
const EMPTY_FORM = { name: '', age: '', contact: '', location: '', state: '', disaster: '', status: 'Safe', notes: '' };

const statusStyle = s => ({ Safe: 'sr-stat-safe', Unknown: 'sr-stat-unknown', 'Needs Help': 'sr-stat-danger' }[s] || 'sr-stat-unknown');
const statusIcon = s => s === 'Safe' ? <CheckCircle size={13}/> : s === 'Needs Help' ? <AlertTriangle size={13}/> : <Clock size={13}/>;

const SafetyRegistry = () => {
  const [registry, setRegistry] = useState(SAMPLE_REGISTRY);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All States');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);

  const filtered = registry.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchState = stateFilter === 'All States' || p.state === stateFilter;
    return matchSearch && matchStatus && matchState;
  });

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = e => {
    e.preventDefault();
    const newEntry = { id: Date.now(), ...form, age: parseInt(form.age) || 0, updatedAt: 'Just now' };
    setRegistry(prev => [newEntry, ...prev]);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setShowForm(false); setForm(EMPTY_FORM); }, 3000);
  };

  const safeCount = registry.filter(r => r.status === 'Safe').length;
  const needsHelpCount = registry.filter(r => r.status === 'Needs Help').length;

  return (
    <div className="safety-page">
      {/* Header */}
      <div className="mp-header">
        <div>
          <h1 className="mp-title"><Shield size={28}/> Safety Registry</h1>
          <p className="mp-subtitle">
            India Disaster Relief — Mark yourself or family safe &nbsp;|&nbsp;
            <span className="mp-stat-count" style={{ color: '#22c55e' }}>{safeCount} Safe</span>
            &nbsp;·&nbsp;
            <span className="mp-stat-count" style={{ color: '#ef4444' }}>{needsHelpCount} Needs Help</span>
          </p>
        </div>
        <button className="mp-report-btn" onClick={() => setShowForm(true)}>
          <UserPlus size={18}/> Add to Registry
        </button>
      </div>

      {/* KPI */}
      <div className="kpi-row">
        {[
          { label: 'Total Registered', value: registry.length, color: 'blue', icon: <Shield size={20}/> },
          { label: 'Confirmed Safe', value: safeCount, color: 'green', icon: <CheckCircle size={20}/> },
          { label: 'Needs Help', value: needsHelpCount, color: 'red', icon: <AlertTriangle size={20}/> },
          { label: 'Unknown Status', value: registry.filter(r => r.status === 'Unknown').length, color: 'orange', icon: <Clock size={20}/> },
        ].map((k, i) => (
          <div key={i} className={`kpi-card kpi-${k.color}`}>
            <div className={`kpi-icon kpi-icon-${k.color}`}>{k.icon}</div>
            <div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mp-filters">
        <div className="mp-search-wrap">
          <Search size={18} className="mp-search-icon"/>
          <input
            type="text" placeholder="Search by name or location…"
            value={search} onChange={e => setSearch(e.target.value)} className="mp-search-input"
          />
          {search && <button className="mp-clear-search" onClick={() => setSearch('')}><X size={16}/></button>}
        </div>
        <div className="mp-filter-chips">
          {STATUS_OPTIONS.map(s => (
            <button key={s} className={`filter-chip ${statusFilter === s ? 'chip-active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</button>
          ))}
        </div>
        <select className="mp-state-select" value={stateFilter} onChange={e => setStateFilter(e.target.value)}>
          {STATES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="mp-result-meta">Showing <strong>{filtered.length}</strong> of <strong>{registry.length}</strong> records</div>

      {/* Cards */}
      <div className="mp-grid">
        {filtered.map((p, i) => (
          <div key={i} className="mp-card">
            <div className="mp-card-top">
              <div className="mp-avatar" style={{ background: p.status === 'Safe' ? '#16a34a' : p.status === 'Needs Help' ? '#dc2626' : '#d97706' }}>
                {p.name.charAt(0)}
              </div>
              <div className="mp-card-info">
                <h3 className="mp-name">{p.name}</h3>
                <div className="mp-meta-row">
                  <span className="mp-age">{p.age} yrs</span>
                  {p.disaster && <span className="mp-disaster-tag">{p.disaster}</span>}
                </div>
              </div>
              <span className={`mp-status-badge ${statusStyle(p.status)}`}>
                {statusIcon(p.status)} {p.status}
              </span>
            </div>
            <div className="mp-detail-row"><MapPin size={13}/> <span>{p.location}</span></div>
            {p.contact && (
              <div className="mp-detail-row"><Phone size={13}/> <a href={`tel:${p.contact}`} className="mp-phone">{p.contact}</a></div>
            )}
            <div className="mp-detail-row"><Clock size={13}/> <span>Updated {p.updatedAt}</span></div>
            {p.notes && <div className="mp-desc">{p.notes}</div>}
            {p.state && (
              <div className="mp-card-footer"><span className="mp-state-tag">🇮🇳 {p.state}</span></div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="mp-empty"><Search size={40} className="mp-empty-icon"/><p>No records found.</p></div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="mp-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2><Shield size={22}/> Add to Safety Registry</h2>
              <button className="mp-close" onClick={() => setShowForm(false)}><X size={22}/></button>
            </div>
            {submitted ? (
              <div className="mp-success">
                <CheckCircle size={52} color="#22c55e"/>
                <h3>Registered!</h3>
                <p>This person has been added to the India Disaster Safety Registry.</p>
              </div>
            ) : (
              <form className="mp-form" onSubmit={handleSubmit}>
                <div className="mp-form-section">Person Details</div>
                <div className="mp-form-row">
                  <div className="mp-field"><label>Full Name *</label><input name="name" required placeholder="Full name" value={form.name} onChange={handleChange}/></div>
                  <div className="mp-field"><label>Age *</label><input name="age" required type="number" min="1" max="120" placeholder="Age" value={form.age} onChange={handleChange}/></div>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Safety Status *</label>
                    <select name="status" value={form.status} onChange={handleChange}>
                      <option>Safe</option><option>Needs Help</option><option>Unknown</option>
                    </select>
                  </div>
                  <div className="mp-field"><label>Contact Number *</label><input name="contact" required type="tel" placeholder="+91 XXXXX XXXXX" value={form.contact} onChange={handleChange}/></div>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field"><label>Current Location *</label><input name="location" required placeholder="e.g. Andheri East, Mumbai" value={form.location} onChange={handleChange}/></div>
                  <div className="mp-field">
                    <label>State *</label>
                    <select name="state" value={form.state} onChange={handleChange}>
                      <option value="">Select State</option>
                      {STATES.slice(1).map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Disaster Type</label>
                    <select name="disaster" value={form.disaster} onChange={handleChange}>
                      <option value="">Select Type</option>
                      <option>Flood</option><option>Cyclone</option><option>Earthquake</option><option>Landslide</option><option>Heatwave</option><option>Other</option>
                    </select>
                  </div>
                </div>
                <div className="mp-field"><label>Additional Notes</label><textarea name="notes" rows={2} placeholder="Any medical needs, special requirements…" value={form.notes} onChange={handleChange}/></div>
                <div className="mp-form-actions">
                  <button type="button" className="mp-btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="mp-btn-submit"><Send size={16}/> Register Person</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SafetyRegistry;
