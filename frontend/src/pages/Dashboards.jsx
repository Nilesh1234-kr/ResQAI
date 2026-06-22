import { useState, useEffect } from 'react';
import {
  Building2, Stethoscope, ShieldCheck, AlertTriangle, Truck,
  Bed, Ambulance, Package, Users, Zap, MapPin, Phone,
  TrendingUp, Activity, CheckCircle, Clock, RefreshCw
} from 'lucide-react';

/* ── India-specific static context ── */
const STATES = ['All States', 'Maharashtra', 'Odisha', 'Delhi', 'Uttarakhand', 'Kerala', 'Gujarat', 'Tamil Nadu'];

const SUMMARY_STATS = [
  { label: 'Active Incidents', value: '4', icon: <AlertTriangle size={20}/>, color: 'red'  },
  { label: 'NDRF Teams Deployed', value: '12', icon: <ShieldCheck size={20}/>, color: 'blue' },
  { label: 'People Evacuated', value: '14,320', icon: <Users size={20}/>, color: 'green' },
  { label: 'Relief Ops Active', value: '8', icon: <Truck size={20}/>, color: 'orange' },
];

const statusColor = (s = '') => {
  const lc = s.toLowerCase();
  if (lc === 'active')      return 'green';
  if (lc === 'available')   return 'green';
  if (lc === 'dispatched')  return 'blue';
  if (lc === 'standby')     return 'yellow';
  return 'gray';
};

const Dashboards = () => {
  const [activeTab, setActiveTab] = useState('government');
  const [hospitals, setHospitals]   = useState([]);
  const [shelters, setShelters]     = useState([]);
  const [resources, setResources]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [stateFilter, setStateFilter] = useState('All States');

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      fetch('http://localhost:8000/api/hospitals').then(r => r.json()),
      fetch('http://localhost:8000/api/shelters').then(r => r.json()),
      fetch('http://localhost:8000/api/resources').then(r => r.json()),
    ]).then(([h, s, r]) => {
      setHospitals(h.hospitals || []);
      setShelters(s.shelters || []);
      setResources(r.resources || []);
      setLastRefresh(new Date());
    }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const tabs = [
    { id: 'government', label: 'Govt. Overview',   icon: <Building2 size={18}/> },
    { id: 'responder',  label: 'Relief Camps',      icon: <ShieldCheck size={18}/> },
    { id: 'hospital',   label: 'Medical Centres',   icon: <Stethoscope size={18}/> },
  ];

  return (
    <div className="dash-page">
      {/* ── Page Header ── */}
      <div className="dash-page-header">
        <div>
          <h1 className="dash-title">🇮🇳 India Disaster Command Centre</h1>
          <p className="dash-subtitle">
            Live coordination dashboard — NDMA / NDRF / State Disaster Management Authorities
          </p>
        </div>
        <div className="dash-header-right">
          <span className="refresh-time">
            <Clock size={14}/> Updated {lastRefresh.toLocaleTimeString('en-IN')}
          </span>
          <button className="refresh-btn" onClick={fetchAll}>
            <RefreshCw size={16}/> Refresh
          </button>
        </div>
      </div>

      {/* ── Summary KPI Row ── */}
      <div className="kpi-row">
        {SUMMARY_STATS.map((k, i) => (
          <div key={i} className={`kpi-card kpi-${k.color}`}>
            <div className={`kpi-icon kpi-icon-${k.color}`}>{k.icon}</div>
            <div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="dash-tabs">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`dash-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
        <div className="tab-spacer" />
        <select
          className="state-filter"
          value={stateFilter}
          onChange={e => setStateFilter(e.target.value)}
        >
          {STATES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading && <div className="loading-bar"><div className="loading-fill" /></div>}

      {/* ── Government Tab ── */}
      {activeTab === 'government' && (
        <div className="tab-body">
          <div className="section-label">🚁 NDRF / ODRAF Resource Deployment</div>
          <div className="resource-table-wrap">
            <table className="india-table">
              <thead>
                <tr>
                  <th>Unit ID</th><th>Resource Type</th><th>Location</th>
                  <th>Authority</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((r, i) => (
                  <tr key={i}>
                    <td><span className="unit-id">{r.id}</span></td>
                    <td>{r.type}</td>
                    <td><MapPin size={13} className="inline-icon"/> {r.location}</td>
                    <td>{r.operator}</td>
                    <td>
                      <span className={`status-pill pill-${statusColor(r.status)}`}>
                        <span className={`pill-dot dot-${statusColor(r.status)}`}/>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="section-label mt-32">📊 State-wise Alert Summary</div>
          <div className="alert-summary-grid">
            {[
              { state: 'Maharashtra', alert: 'Red Alert', type: 'Flood', people: '8,200', ndrf: '4 teams' },
              { state: 'Odisha',      alert: 'Red Alert', type: 'Cyclone', people: '4,120', ndrf: '6 teams' },
              { state: 'Delhi',       alert: 'Orange',   type: 'Heatwave', people: '—', ndrf: '1 team' },
              { state: 'Uttarakhand', alert: 'Orange',   type: 'Landslide', people: '2,000', ndrf: '3 teams' },
            ].map((row, i) => (
              <div key={i} className={`alert-card ac-${row.alert === 'Red Alert' ? 'red' : 'orange'}`}>
                <div className="ac-header">
                  <span className="ac-state">{row.state}</span>
                  <span className={`ac-badge ${row.alert === 'Red Alert' ? 'badge-red-sm' : 'badge-orange-sm'}`}>
                    {row.alert}
                  </span>
                </div>
                <div className="ac-type">{row.type}</div>
                <div className="ac-meta">
                  <span><Users size={12}/> {row.people} affected</span>
                  <span><ShieldCheck size={12}/> {row.ndrf}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Relief Camps Tab ── */}
      {activeTab === 'responder' && (
        <div className="tab-body">
          <div className="section-label">🏕️ Active Relief & Shelter Camps</div>
          <div className="shelter-cards-grid">
            {shelters.map((s, i) => {
              const pct = Math.round((s.occupied / s.capacity) * 100);
              const critical = pct >= 80;
              return (
                <div key={i} className="shelter-detail-card">
                  <div className="sdc-header">
                    <div>
                      <h3 className="sdc-name">{s.name}</h3>
                      <p className="sdc-location"><MapPin size={13}/> {s.location}</p>
                    </div>
                    <span className={`sdc-status ${s.status === 'Open' ? 'sdc-open' : 'sdc-full'}`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="sdc-capacity">
                    <div className="sdc-cap-row">
                      <span className="sdc-cap-label">Occupancy</span>
                      <span className={`sdc-cap-pct ${critical ? 'pct-critical' : 'pct-safe'}`}>{pct}%</span>
                    </div>
                    <div className="sdc-bar">
                      <div className={`sdc-fill ${critical ? 'fill-red' : 'fill-green'}`} style={{ width: `${pct}%` }}/>
                    </div>
                    <div className="sdc-numbers">{s.occupied.toLocaleString()} / {s.capacity.toLocaleString()} people</div>
                  </div>
                  <div className="sdc-clearance">✅ {s.hazard_clearance}</div>
                  <div className="sdc-supplies">
                    {s.supplies.map((sup, j) => (
                      <span key={j} className="sup-tag">{sup}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Hospital Tab ── */}
      {activeTab === 'hospital' && (
        <div className="tab-body">
          <div className="section-label">🏥 Government & Major Hospitals (India)</div>
          <div className="hospital-cards-grid">
            {hospitals.map((h, i) => (
              <div key={i} className="hospital-detail-card">
                <div className="hdc-top">
                  <div className="hdc-icon"><Stethoscope size={22}/></div>
                  <div>
                    <h3 className="hdc-name">{h.name}</h3>
                    <p className="hdc-loc"><MapPin size={12}/> {h.location}</p>
                  </div>
                </div>
                <div className="hdc-stats">
                  <div className={`hdc-stat ${h.beds_available === 0 ? 'stat-danger' : 'stat-safe'}`}>
                    <Bed size={18}/>
                    <div>
                      <div className="hdc-stat-val">{h.beds_available}</div>
                      <div className="hdc-stat-label">Beds Available</div>
                    </div>
                  </div>
                  <div className={`hdc-stat ${h.ambulances_available === 0 ? 'stat-danger' : 'stat-safe'}`}>
                    <Ambulance size={18}/>
                    <div>
                      <div className="hdc-stat-val">{h.ambulances_available}</div>
                      <div className="hdc-stat-label">Ambulances</div>
                    </div>
                  </div>
                </div>
                <div className="hdc-specialties">
                  {h.specialties.map((sp, j) => <span key={j} className="spec-tag">{sp}</span>)}
                </div>
                <a href={`tel:${h.contact.split(' ').pop()}`} className="hdc-call">
                  <Phone size={14}/> {h.contact}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboards;
