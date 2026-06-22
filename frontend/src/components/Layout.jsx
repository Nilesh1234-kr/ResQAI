import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  Home, MessageSquare, LayoutDashboard, Users, AlertTriangle, Radio,
  MapPin, Package, Shield, Heart
} from 'lucide-react';
import SOSModal from './SOSModal';

const Layout = () => {
  const location = useLocation();
  const [isSOSOpen, setIsSOSOpen] = useState(false);

  const navSections = [
    {
      label: null,
      items: [
        { path: '/',            label: 'Overview',          icon: <Home size={20} /> },
        { path: '/chat',        label: 'AI Assistant',      icon: <MessageSquare size={20} /> },
        { path: '/dashboards',  label: 'Dashboards',        icon: <LayoutDashboard size={20} /> },
      ]
    },
    {
      label: '🇮🇳 India Relief',
      items: [
        { path: '/shelters-roads',   label: 'Shelters & Roads',    icon: <MapPin size={20} /> },
        { path: '/supply-hub',       label: 'Supply Matching Hub', icon: <Package size={20} /> },
        { path: '/safety-registry',  label: 'Safety Registry',     icon: <Shield size={20} /> },
        { path: '/volunteering',     label: 'Volunteering Tasks',  icon: <Heart size={20} /> },
      ]
    },
    {
      label: '🔍 People',
      items: [
        { path: '/missing-persons', label: 'Missing Persons', icon: <Users size={20} /> },
      ]
    },
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <AlertTriangle size={32} color="#ff4b4b" />
          <h1>ResQAI</h1>
        </div>
        <nav className="nav-menu">
          {navSections.map((section, si) => (
            <div key={si} className="nav-section">
              {section.label && (
                <div className="nav-section-label">{section.label}</div>
              )}
              {section.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className="status-indicator">
              <span className="pulse-dot"></span>
              System Active
            </div>
            <button className="btn-sos-nav" onClick={() => setIsSOSOpen(true)}>
              <Radio size={18} /> SOS
            </button>
          </div>
          <div className="user-profile">
            <div className="avatar">A</div>
            <span>Admin</span>
          </div>
        </header>
        <div className="content-scroll">
          <Outlet />
        </div>
      </main>

      <SOSModal isOpen={isSOSOpen} onClose={() => setIsSOSOpen(false)} />
    </div>
  );
};

export default Layout;

