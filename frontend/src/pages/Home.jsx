import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, ShieldAlert, MapPin, Stethoscope, Home as HomeIcon,
  Users, Truck, MessageSquare, Zap, Activity, Navigation, Phone,
  ArrowRight, CheckCircle, Clock, Radio
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// ──────── Leaflet marker fix ────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const makeIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const redIcon    = makeIcon('red');
const orangeIcon = makeIcon('orange');
const blueIcon   = makeIcon('blue');

// ──────── Emergency Lifecycle steps ────────
const LIFECYCLE = [
  { icon: <Zap size={18} />,        label: 'Detect'   },
  { icon: <Activity size={18} />,   label: 'Assess'   },
  { icon: <Radio size={18} />,      label: 'Alert'    },
  { icon: <Navigation size={18} />, label: 'Evacuate' },
  { icon: <Stethoscope size={18}/>, label: 'Treat'    },
  { icon: <HomeIcon size={18} />,   label: 'Support'  },
  { icon: <Truck size={18} />,      label: 'Rescue'   },
  { icon: <CheckCircle size={18}/>, label: 'Recover'  },
];

// ──────── Feature cards config ────────
const FEATURES = [
  { icon: <AlertTriangle size={28} />, title: 'Emergency Detection',  desc: 'Report disasters instantly and upload incident photos for AI classification.', color: 'red',    link: '/chat' },
  { icon: <Radio size={28} />,         title: 'Emergency Alerts',     desc: 'Instant location-based warnings and safety instructions broadcast.', color: 'orange',  link: '/chat' },
  { icon: <Navigation size={28} />,    title: 'Safe Route Guidance',  desc: 'AI-powered evacuation routes avoiding blocked or dangerous roads.', color: 'blue',   link: '/chat' },
  { icon: <Stethoscope size={28} />,   title: 'Medical Assistance',   desc: 'Find nearby hospitals, ambulances, blood banks, and first-aid guidance.', color: 'green',  link: '/dashboards' },
  { icon: <HomeIcon size={28} />,      title: 'Shelter & Relief',     desc: 'Locate relief camps, food distribution centers, and drinking water.', color: 'purple', link: '/dashboards' },
  { icon: <Users size={28} />,         title: 'Missing Persons',      desc: 'Report, search, and reconnect with missing family members.', color: 'yellow', link: '/missing-persons' },
  { icon: <Truck size={28} />,         title: 'Resource Coordination',desc: 'Track NDRF teams, ambulances, and relief supply chains.', color: 'cyan',   link: '/dashboards' },
  { icon: <MessageSquare size={28} />, title: 'Emergency Assistant',  desc: 'AI chatbot for real-time disaster guidance and response help.', color: 'pink',   link: '/chat' },
];

// ──────── India-specific helplines ────────
const HELPLINES = [
  { number: '112', label: 'National Emergency', icon: <Phone size={16}/> },
  { number: '108', label: 'Ambulance',          icon: <Stethoscope size={16}/> },
  { number: '100', label: 'Police',             icon: <ShieldAlert size={16}/> },
  { number: '101', label: 'Fire & Rescue',      icon: <AlertTriangle size={16}/> },
  { number: '1078', label: 'NDMA Helpline',     icon: <Radio size={16}/> },
];

const riskColor = (risk) => {
  const r = risk.toLowerCase();
  if (r.includes('critical')) return 'red';
  if (r.includes('high'))     return 'orange';
  if (r.includes('medium'))   return 'yellow';
  return 'green';
};

// ──────── Component ────────
const Home = () => {
  const [disasters, setDisasters] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/mock-disasters')
      .then(r => r.json())
      .then(d => setDisasters(d.disasters || []))
      .catch(console.error);
  }, []);

  const criticalCount  = disasters.filter(d => ['critical', 'high'].includes(d.risk.toLowerCase())).length;
  const monitoredCount = disasters.length;

  const getMarkerIcon = (risk) => {
    const r = risk.toLowerCase();
    if (r.includes('critical')) return redIcon;
    if (r.includes('high'))     return orangeIcon;
    return blueIcon;
  };

  return (
    <div className="home-page">

      {/* ── Hero Banner ── */}
      <div className="hero-banner">
        <div className="hero-text">
          <div className="hero-badge"><Zap size={14}/> Live Emergency Platform · India</div>
          <h1>ResQAI Disaster<br/><span className="gradient-text">Response Command</span></h1>
          <p>AI-powered platform for real-time disaster detection, rescue coordination, and citizen safety across India.</p>
          <div className="hero-actions">
            <Link to="/chat" className="btn-primary-lg"><MessageSquare size={18}/> AI Emergency Chat</Link>
            <Link to="/dashboards" className="btn-outline-lg"><LayoutDashboardIcon size={18}/> Open Dashboards</Link>
          </div>
        </div>
        <div className="hero-stats-panel">
          <div className="live-stat">
            <span className="live-dot"></span>
            <span className="live-label">LIVE MONITORING</span>
          </div>
          <div className="stat-row">
            <div className={`stat-chip danger`}>
              <AlertTriangle size={18}/> <span>{criticalCount} High-Risk Zones</span>
            </div>
            <div className="stat-chip safe">
              <CheckCircle size={18}/> <span>{monitoredCount} Regions Monitored</span>
            </div>
            <div className="stat-chip info">
              <Clock size={18}/> <span>System Optimal</span>
            </div>
          </div>
          {/* Helplines */}
          <div className="helplines-mini">
            <p className="helplines-title">🇮🇳 Emergency Helplines</p>
            <div className="helplines-row">
              {HELPLINES.map(h => (
                <a key={h.number} href={`tel:${h.number}`} className="helpline-chip">
                  {h.icon}<span className="hl-number">{h.number}</span><span className="hl-label">{h.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Emergency Lifecycle ── */}
      <div className="lifecycle-strip">
        <p className="lifecycle-label">Emergency Lifecycle</p>
        <div className="lifecycle-steps">
          {LIFECYCLE.map((step, i) => (
            <div key={i} className="lifecycle-step">
              <div className="step-icon">{step.icon}</div>
              <span>{step.label}</span>
              {i < LIFECYCLE.length - 1 && <ArrowRight size={14} className="step-arrow" />}
            </div>
          ))}
        </div>
      </div>

      {/* ── Map + Active Incidents ── */}
      <div className="map-incidents-grid">
        <div className="map-panel">
          <div className="panel-header">
            <MapPin size={20} className="text-accent" />
            <h2>Live Incident Map</h2>
            <span className="panel-badge">{disasters.length} Active</span>
          </div>
          <MapContainer
            center={[22.5937, 78.9629]}
            zoom={5}
            scrollWheelZoom
            style={{ height: '380px', width: '100%', borderRadius: '10px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {disasters.map((inc, i) => (
              <Marker key={i} position={[inc.lat, inc.lng]} icon={getMarkerIcon(inc.risk)}>
                <Popup>
                  <div className="map-popup">
                    <strong>{inc.city}</strong>
                    <div className={`popup-badge badge-${riskColor(inc.risk)}`}>{inc.risk}</div>
                    <div className="popup-row"><b>Type:</b> {inc.type}</div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="incidents-panel">
          <div className="panel-header">
            <AlertTriangle size={20} className="text-danger" />
            <h2>Active Incidents</h2>
          </div>
          <div className="incidents-scroll">
            {disasters.map((inc, i) => (
              <button
                key={i}
                className={`incident-row ${selected === i ? 'selected' : ''} sev-${riskColor(inc.risk)}`}
                onClick={() => setSelected(i === selected ? null : i)}
              >
                <div className="inc-left">
                  <div className={`inc-dot dot-${riskColor(inc.risk)}`}></div>
                  <div>
                    <div className="inc-city">{inc.city}</div>
                    <div className="inc-type">{inc.type}</div>
                  </div>
                </div>
                <span className={`badge-sm badge-${riskColor(inc.risk)}`}>{inc.risk}</span>
              </button>
            ))}
          </div>
          <Link to="/chat" className="chat-cta">
            <MessageSquare size={16}/> Ask AI for Emergency Help <ArrowRight size={14}/>
          </Link>
        </div>
      </div>

      {/* ── Features Grid ── */}
      <div className="features-section">
        <div className="section-header">
          <h2>Platform Capabilities</h2>
          <p>End-to-end emergency response tools for citizens, responders, and authorities.</p>
        </div>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <Link key={i} to={f.link} className={`feature-card fc-${f.color}`}>
              <div className={`fc-icon-wrap fc-icon-${f.color}`}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <span className="fc-link">Learn more <ArrowRight size={14}/></span>
            </Link>
          ))}
        </div>
      </div>

    </div>
  );
};

// Inline alias to avoid circular
const LayoutDashboardIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);

export default Home;
