import { useState, useEffect } from 'react';
import {
  Home, MapPin, AlertTriangle, CheckCircle, Navigation,
  Truck, RefreshCw, Clock, Users, Shield
} from 'lucide-react';

const ROAD_STATUS = [
  { route: 'NH-48 Mumbai–Pune Expressway', status: 'Partial Closure', reason: 'Flooding near Khopoli', color: 'orange' },
  { route: 'NH-16 Bhubaneswar–Visakhapatnam', status: 'Closed', reason: 'Cyclone debris', color: 'red' },
  { route: 'NH-7 Uttarkashi–Gangotri', status: 'Closed', reason: 'Landslide blockage', color: 'red' },
  { route: 'NH-44 Delhi–Chandigarh', status: 'Open', reason: 'Clear conditions', color: 'green' },
  { route: 'NH-27 Jaipur–Jodhpur', status: 'Open', reason: 'Normal traffic', color: 'green' },
  { route: 'NH-66 Mumbai–Goa Coastal Road', status: 'Caution', reason: 'High tide warning', color: 'yellow' },
];

const statusBadge = (color) => ({
  red: 'sr-badge-red', orange: 'sr-badge-orange',
  yellow: 'sr-badge-yellow', green: 'sr-badge-green',
}[color] || 'sr-badge-green');

const SheltersRoads = () => {
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [tab, setTab] = useState('shelters');

  const fetchData = () => {
    setLoading(true);
    fetch('http://localhost:8000/api/shelters')
      .then(r => r.json())
      .then(d => { setShelters(d.shelters || []); setLastRefresh(new Date()); })
      .catch(() => setShelters([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="sr-page">
      {/* Header */}
      <div className="sr-header">
        <div>
          <h1 className="sr-title">🏕️ Shelters &amp; Road Status</h1>
          <p className="sr-subtitle">India Disaster Relief — Active shelters and real-time road network status</p>
        </div>
        <div className="sr-header-right">
          <span className="refresh-time"><Clock size={14}/> {lastRefresh.toLocaleTimeString('en-IN')}</span>
          <button className="refresh-btn" onClick={fetchData}><RefreshCw size={16}/> Refresh</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="sr-tabs">
        <button className={`sr-tab ${tab === 'shelters' ? 'active' : ''}`} onClick={() => setTab('shelters')}>
          <Home size={16}/> Shelters
        </button>
        <button className={`sr-tab ${tab === 'roads' ? 'active' : ''}`} onClick={() => setTab('roads')}>
          <Navigation size={16}/> Road Network
        </button>
      </div>

      {loading && <div className="loading-bar"><div className="loading-fill"/></div>}

      {/* Shelters Tab */}
      {tab === 'shelters' && (
        <div className="tab-body">
          <div className="section-label">🏠 Active Government Relief Shelters — India</div>
          <div className="shelter-cards-grid">
            {shelters.length === 0 && !loading && (
              <div className="sr-empty"><Home size={40}/><p>No shelter data available. Start the backend server.</p></div>
            )}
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
                    <span className={`sdc-status ${s.status === 'Open' ? 'sdc-open' : 'sdc-full'}`}>{s.status}</span>
                  </div>
                  <div className="sdc-capacity">
                    <div className="sdc-cap-row">
                      <span className="sdc-cap-label">Occupancy</span>
                      <span className={`sdc-cap-pct ${critical ? 'pct-critical' : 'pct-safe'}`}>{pct}%</span>
                    </div>
                    <div className="sdc-bar">
                      <div className={`sdc-fill ${critical ? 'fill-red' : 'fill-green'}`} style={{ width: `${pct}%` }}/>
                    </div>
                    <div className="sdc-numbers">{s.occupied?.toLocaleString()} / {s.capacity?.toLocaleString()} people</div>
                  </div>
                  <div className="sdc-clearance">✅ {s.hazard_clearance}</div>
                  <div className="sdc-supplies">
                    {(s.supplies || []).map((sup, j) => <span key={j} className="sup-tag">{sup}</span>)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick stats */}
          <div className="section-label mt-32">📊 Shelter Network Summary</div>
          <div className="sr-stats-row">
            {[
              { label: 'Total Shelters', value: shelters.length, icon: <Home size={18}/>, color: 'blue' },
              { label: 'Open Shelters', value: shelters.filter(s => s.status === 'Open').length, icon: <CheckCircle size={18}/>, color: 'green' },
              { label: 'Total Capacity', value: shelters.reduce((a, s) => a + (s.capacity || 0), 0).toLocaleString(), icon: <Users size={18}/>, color: 'purple' },
              { label: 'People Sheltered', value: shelters.reduce((a, s) => a + (s.occupied || 0), 0).toLocaleString(), icon: <Shield size={18}/>, color: 'orange' },
            ].map((st, i) => (
              <div key={i} className={`kpi-card kpi-${st.color}`}>
                <div className={`kpi-icon kpi-icon-${st.color}`}>{st.icon}</div>
                <div>
                  <div className="kpi-value">{st.value}</div>
                  <div className="kpi-label">{st.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Roads Tab */}
      {tab === 'roads' && (
        <div className="tab-body">
          <div className="section-label">🛣️ National Highway Status — India</div>
          <div className="resource-table-wrap">
            <table className="india-table">
              <thead>
                <tr>
                  <th>Route</th><th>Status</th><th>Reason / Advisory</th>
                </tr>
              </thead>
              <tbody>
                {ROAD_STATUS.map((r, i) => (
                  <tr key={i}>
                    <td><span className="unit-id"><Navigation size={13} style={{ marginRight: 6 }}/>{r.route}</span></td>
                    <td>
                      <span className={`status-pill ${statusBadge(r.color)}`}>
                        <span className={`pill-dot dot-${r.color}`}/>
                        {r.status}
                      </span>
                    </td>
                    <td>{r.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="section-label mt-32">🚛 NDRF Road Clearance Teams</div>
          <div className="sr-clearance-grid">
            {[
              { team: 'NDRF Battalion 5', location: 'NH-16 Odisha', task: 'Debris Removal', status: 'Active' },
              { team: 'SDRF Maharashtra', location: 'NH-48 Khopoli', task: 'Flood Pumping', status: 'Active' },
              { team: 'BRO Uttarakhand', location: 'NH-7 Uttarkashi', task: 'Landslide Clearance', status: 'Active' },
              { team: 'NDRF Battalion 15', location: 'NH-27 Rajasthan', task: 'Monitoring', status: 'Standby' },
            ].map((t, i) => (
              <div key={i} className="sr-clearance-card">
                <div className="sr-cc-top">
                  <Truck size={18} className="sr-cc-icon"/>
                  <span className="sr-cc-team">{t.team}</span>
                  <span className={`status-pill pill-${t.status === 'Active' ? 'green' : 'yellow'}`}>
                    <span className={`pill-dot dot-${t.status === 'Active' ? 'green' : 'yellow'}`}/>{t.status}
                  </span>
                </div>
                <div className="sr-cc-detail"><MapPin size={12}/> {t.location}</div>
                <div className="sr-cc-task">{t.task}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SheltersRoads;
