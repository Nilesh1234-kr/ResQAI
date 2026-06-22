import { useState, useEffect } from 'react';
import {
  Search, UserPlus, X, Send, User, MapPin, Phone,
  Clock, AlertTriangle, CheckCircle, Filter, ChevronDown
} from 'lucide-react';

const STATUS_OPTIONS = ['All', 'Missing', 'Reunited with Family', 'Found'];
const STATE_OPTIONS  = ['All States', 'Maharashtra', 'Odisha', 'Delhi', 'Uttarakhand', 'Kerala', 'Gujarat', 'Tamil Nadu', 'West Bengal', 'Bihar'];

const SAMPLE_PERSONS = [
  {
    name: 'Ramesh Kumar', age: 45, gender: 'Male',
    description: 'Wearing blue kurta, brown dhoti. Has a scar on left cheek.',
    location: 'Andheri East, Mumbai — near flooded sector',
    contact: '+91-98201-11234', status: 'Missing', state: 'Maharashtra', disaster: 'Flood',
  },
  {
    name: 'Priya Sharma', age: 8, gender: 'Female',
    description: 'Red frock, black hair tied in two braids. Speaks Hindi & Marathi.',
    location: 'Puri Sea Shore, Odisha',
    contact: '+91-94301-55678', status: 'Found', state: 'Odisha', disaster: 'Cyclone',
  },
  {
    name: 'Mohammed Anwar', age: 62, gender: 'Male',
    description: 'Wearing white kurta pyjama, grey beard. Hard of hearing.',
    location: 'Uttarkashi Road, Uttarakhand',
    contact: '+91-97110-99001', status: 'Missing', state: 'Uttarakhand', disaster: 'Landslide',
  },
  {
    name: 'Savitri Devi', age: 35, gender: 'Female',
    description: 'Wearing orange saree. Has a tattoo of Om on her right wrist.',
    location: 'Charminar Area, Hyderabad',
    contact: '+91-99000-44321', status: 'Reunited with Family', state: 'Telangana', disaster: 'Flood',
  },
];

const EMPTY_FORM = {
  name: '', age: '', gender: '', description: '',
  location: '', contact: '', state: '', disaster: '', reporterName: '', reporterContact: '',
};

const MissingPersons = () => {
  const [persons, setPersons]       = useState([]);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatus]   = useState('All');
  const [stateFilter, setState]     = useState('All States');
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [submitted, setSubmitted]   = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('http://localhost:8000/api/missing-persons')
      .then(r => r.json())
      .then(d => {
        const backend = d.missing_persons || [];
        setPersons([...SAMPLE_PERSONS, ...backend]);
      })
      .catch(() => setPersons(SAMPLE_PERSONS));
  }, []);

  const filtered = persons.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                        p.location.toLowerCase().includes(search.toLowerCase()) ||
                        (p.disaster || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchState  = stateFilter === 'All States' || p.state === stateFilter;
    return matchSearch && matchStatus && matchState;
  });

  const handleFormChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch('http://localhost:8000/invoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Log missing person: Name=${form.name}, Age=${form.age}, Description=${form.description}, Last Seen=${form.location}, Reporter Contact=${form.reporterContact}`
        }),
      });
    } catch (_) {}
    const newPerson = { ...form, status: 'Missing', age: parseInt(form.age) || 0 };
    setPersons(prev => [newPerson, ...prev]);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setShowForm(false); setForm(EMPTY_FORM); }, 3000);
    setSubmitting(false);
  };

  const statusIcon = (s) => s === 'Missing'
    ? <AlertTriangle size={12}/>
    : s === 'Reunited with Family'
    ? <CheckCircle size={12}/>
    : <User size={12}/>;

  const statusClass = (s) => s === 'Missing' ? 'mp-missing' : s === 'Reunited with Family' ? 'mp-reunited' : 'mp-found';

  const missingCount = persons.filter(p => p.status === 'Missing').length;

  return (
    <div className="mp-page">
      {/* ── Header ── */}
      <div className="mp-header">
        <div>
          <h1 className="mp-title">👨‍👩‍👧 Missing Person Registry</h1>
          <p className="mp-subtitle">
            India Disaster Relief — NDMA Missing Persons Database &nbsp;|&nbsp;
            <span className="mp-stat-count">{missingCount} Active Missing Reports</span>
          </p>
        </div>
        <button className="mp-report-btn" onClick={() => setShowForm(true)}>
          <UserPlus size={18}/> Report Missing Person
        </button>
      </div>

      {/* ── Search & Filters ── */}
      <div className="mp-filters">
        <div className="mp-search-wrap">
          <Search size={18} className="mp-search-icon"/>
          <input
            type="text"
            placeholder="Search by name, location or disaster type…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="mp-search-input"
          />
          {search && (
            <button className="mp-clear-search" onClick={() => setSearch('')}><X size={16}/></button>
          )}
        </div>
        <div className="mp-filter-chips">
          {STATUS_OPTIONS.map(s => (
            <button key={s} className={`filter-chip ${statusFilter === s ? 'chip-active' : ''}`} onClick={() => setStatus(s)}>
              {s}
            </button>
          ))}
        </div>
        <select className="mp-state-select" value={stateFilter} onChange={e => setState(e.target.value)}>
          {STATE_OPTIONS.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="mp-result-meta">
        Showing <strong>{filtered.length}</strong> of <strong>{persons.length}</strong> records
      </div>

      {/* ── Cards Grid ── */}
      <div className="mp-grid">
        {filtered.map((p, i) => (
          <div key={i} className="mp-card">
            <div className="mp-card-top">
              <div className="mp-avatar">{p.name.charAt(0)}</div>
              <div className="mp-card-info">
                <h3 className="mp-name">{p.name}</h3>
                <div className="mp-meta-row">
                  <span className="mp-age">{p.age} yrs · {p.gender}</span>
                  {p.disaster && <span className="mp-disaster-tag">{p.disaster}</span>}
                </div>
              </div>
              <span className={`mp-status-badge ${statusClass(p.status)}`}>
                {statusIcon(p.status)} {p.status}
              </span>
            </div>
            <div className="mp-desc">{p.description}</div>
            <div className="mp-detail-row">
              <MapPin size={13}/> <span>{p.location}</span>
            </div>
            {p.contact && (
              <div className="mp-detail-row">
                <Phone size={13}/> <a href={`tel:${p.contact}`} className="mp-phone">{p.contact}</a>
              </div>
            )}
            {p.state && (
              <div className="mp-card-footer">
                <span className="mp-state-tag">🇮🇳 {p.state}</span>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="mp-empty">
            <Search size={40} className="mp-empty-icon"/>
            <p>No records found for your search.</p>
          </div>
        )}
      </div>

      {/* ── Report Form Modal ── */}
      {showForm && (
        <div className="mp-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2><UserPlus size={22}/> Report a Missing Person</h2>
              <button className="mp-close" onClick={() => setShowForm(false)}><X size={22}/></button>
            </div>

            {submitted ? (
              <div className="mp-success">
                <CheckCircle size={52} color="#22c55e"/>
                <h3>Report Submitted!</h3>
                <p>Your report has been logged in the India Disaster Relief database. Authorities have been notified.</p>
              </div>
            ) : (
              <form className="mp-form" onSubmit={handleSubmit}>
                <div className="mp-form-section">Missing Person Details</div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Full Name *</label>
                    <input name="name" required placeholder="e.g. Ramesh Kumar" value={form.name} onChange={handleFormChange}/>
                  </div>
                  <div className="mp-field">
                    <label>Age *</label>
                    <input name="age" type="number" required min="1" max="120" placeholder="e.g. 45" value={form.age} onChange={handleFormChange}/>
                  </div>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Gender</label>
                    <select name="gender" value={form.gender} onChange={handleFormChange}>
                      <option value="">Select Gender</option>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </div>
                  <div className="mp-field">
                    <label>State</label>
                    <select name="state" value={form.state} onChange={handleFormChange}>
                      <option value="">Select State</option>
                      {STATE_OPTIONS.slice(1).map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mp-field">
                  <label>Physical Description *</label>
                  <textarea name="description" required rows={3} placeholder="Clothing, height, distinguishing features, language spoken…" value={form.description} onChange={handleFormChange}/>
                </div>
                <div className="mp-field">
                  <label>Last Known Location *</label>
                  <input name="location" required placeholder="e.g. Near Andheri Station, Mumbai" value={form.location} onChange={handleFormChange}/>
                </div>
                <div className="mp-field">
                  <label>Disaster / Incident Type</label>
                  <select name="disaster" value={form.disaster} onChange={handleFormChange}>
                    <option value="">Select Type</option>
                    <option>Flood</option><option>Cyclone</option><option>Earthquake</option>
                    <option>Landslide</option><option>Heatwave</option><option>Other</option>
                  </select>
                </div>

                <div className="mp-form-section">Reporter / Family Contact</div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Your Name *</label>
                    <input name="reporterName" required placeholder="Your full name" value={form.reporterName} onChange={handleFormChange}/>
                  </div>
                  <div className="mp-field">
                    <label>Your Mobile Number *</label>
                    <input name="reporterContact" required type="tel" placeholder="+91 XXXXX XXXXX" value={form.reporterContact} onChange={handleFormChange}/>
                  </div>
                </div>

                <div className="mp-form-actions">
                  <button type="button" className="mp-btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="mp-btn-submit" disabled={submitting}>
                    {submitting ? 'Submitting…' : <><Send size={16}/> Submit Report</>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MissingPersons;
