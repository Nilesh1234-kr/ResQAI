import { useState } from 'react';
import { Package, Plus, CheckCircle, Clock, MapPin, ArrowRight, Zap, Truck, Send, X } from 'lucide-react';

const SUPPLY_ITEMS = [
  { id: 1, type: 'Need', item: 'Drinking Water (500L)', location: 'Andheri East, Mumbai', state: 'Maharashtra', urgency: 'Critical', status: 'Unmatched', disaster: 'Flood', posted: '2h ago' },
  { id: 2, type: 'Offer', item: 'Food Packets (200 units)', location: 'Thane, Mumbai', state: 'Maharashtra', urgency: 'High', status: 'Matched', disaster: 'Flood', posted: '1h ago' },
  { id: 3, type: 'Need', item: 'Blankets (50 units)', location: 'Puri, Odisha', state: 'Odisha', urgency: 'High', status: 'Unmatched', disaster: 'Cyclone', posted: '3h ago' },
  { id: 4, type: 'Offer', item: 'Medical Kits (20 boxes)', location: 'Bhubaneswar, Odisha', state: 'Odisha', urgency: 'Medium', status: 'Matched', disaster: 'Cyclone', posted: '4h ago' },
  { id: 5, type: 'Need', item: 'Tarpaulins (30 units)', location: 'Uttarkashi, Uttarakhand', state: 'Uttarakhand', urgency: 'High', status: 'Unmatched', disaster: 'Landslide', posted: '5h ago' },
  { id: 6, type: 'Offer', item: 'Generators (3 units)', location: 'Dehradun, Uttarakhand', state: 'Uttarakhand', urgency: 'High', status: 'Unmatched', disaster: 'Landslide', posted: '30m ago' },
];

const EMPTY_FORM = { type: 'Need', item: '', quantity: '', unit: '', location: '', state: '', disaster: '', contact: '', urgency: 'High' };
const STATES = ['Maharashtra', 'Odisha', 'Delhi', 'Uttarakhand', 'Kerala', 'Gujarat', 'Tamil Nadu', 'West Bengal', 'Bihar', 'Rajasthan'];

const SupplyMatchingHub = () => {
  const [supplies, setSupplies] = useState(SUPPLY_ITEMS);
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);

  const filtered = filter === 'All' ? supplies : supplies.filter(s => s.type === filter);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = e => {
    e.preventDefault();
    const newEntry = {
      id: Date.now(), ...form,
      item: `${form.item} (${form.quantity} ${form.unit})`,
      status: 'Unmatched', posted: 'Just now',
    };
    setSupplies(prev => [newEntry, ...prev]);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setShowForm(false); setForm(EMPTY_FORM); }, 3000);
  };

  const matchSupply = (id) => {
    setSupplies(prev => prev.map(s => s.id === id ? { ...s, status: 'Matched' } : s));
  };

  const urgencyColor = u => ({ Critical: 'red', High: 'orange', Medium: 'yellow', Low: 'green' }[u] || 'gray');

  return (
    <div className="smh-page">
      {/* Header */}
      <div className="smh-header">
        <div>
          <h1 className="smh-title">📦 Supply Matching Hub</h1>
          <p className="smh-subtitle">India Disaster Relief — Connect supply needs with available resources in real time</p>
        </div>
        <button className="smh-add-btn" onClick={() => setShowForm(true)}>
          <Plus size={18}/> Post Supply / Need
        </button>
      </div>

      {/* KPI Row */}
      <div className="kpi-row">
        {[
          { label: 'Total Posts', value: supplies.length, icon: <Package size={20}/>, color: 'blue' },
          { label: 'Needs Posted', value: supplies.filter(s => s.type === 'Need').length, icon: <Zap size={20}/>, color: 'red' },
          { label: 'Offers Available', value: supplies.filter(s => s.type === 'Offer').length, icon: <Truck size={20}/>, color: 'green' },
          { label: 'Matched', value: supplies.filter(s => s.status === 'Matched').length, icon: <CheckCircle size={20}/>, color: 'purple' },
        ].map((k, i) => (
          <div key={i} className={`kpi-card kpi-${k.color}`}>
            <div className={`kpi-icon kpi-icon-${k.color}`}>{k.icon}</div>
            <div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="smh-filters">
        {['All', 'Need', 'Offer'].map(f => (
          <button key={f} className={`dash-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {/* Supply Cards */}
      <div className="smh-grid">
        {filtered.map(s => (
          <div key={s.id} className={`smh-card smh-${s.type === 'Need' ? 'need' : 'offer'}`}>
            <div className="smh-card-top">
              <span className={`smh-type-badge ${s.type === 'Need' ? 'badge-need' : 'badge-offer'}`}>
                {s.type === 'Need' ? '🔴 NEED' : '🟢 OFFER'}
              </span>
              <span className={`status-pill pill-${s.status === 'Matched' ? 'green' : 'gray'}`}>
                <span className={`pill-dot dot-${s.status === 'Matched' ? 'green' : 'gray'}`}/>
                {s.status}
              </span>
            </div>
            <h3 className="smh-item">{s.item}</h3>
            <div className="smh-meta">
              <span><MapPin size={12}/> {s.location}</span>
              <span>🇮🇳 {s.state}</span>
            </div>
            <div className="smh-tags">
              <span className={`smh-urgency smh-u-${urgencyColor(s.urgency)}`}>{s.urgency}</span>
              <span className="smh-disaster-tag">{s.disaster}</span>
              <span className="smh-posted"><Clock size={11}/> {s.posted}</span>
            </div>
            {s.status === 'Unmatched' && (
              <button className="smh-match-btn" onClick={() => matchSupply(s.id)}>
                <ArrowRight size={14}/> Mark as Matched
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Post Form Modal */}
      {showForm && (
        <div className="mp-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2><Package size={22}/> Post Supply or Need</h2>
              <button className="mp-close" onClick={() => setShowForm(false)}><X size={22}/></button>
            </div>
            {submitted ? (
              <div className="mp-success">
                <CheckCircle size={52} color="#22c55e"/>
                <h3>Posted Successfully!</h3>
                <p>Your supply listing has been added to the hub. NDMA coordinators will review and match it.</p>
              </div>
            ) : (
              <form className="mp-form" onSubmit={handleSubmit}>
                <div className="mp-form-section">Listing Type</div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Type *</label>
                    <select name="type" value={form.type} onChange={handleChange}>
                      <option>Need</option><option>Offer</option>
                    </select>
                  </div>
                  <div className="mp-field">
                    <label>Urgency *</label>
                    <select name="urgency" value={form.urgency} onChange={handleChange}>
                      <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                    </select>
                  </div>
                </div>
                <div className="mp-form-section">Item Details</div>
                <div className="mp-field">
                  <label>Item Name *</label>
                  <input name="item" required placeholder="e.g. Drinking Water, Blankets, Food Packets" value={form.item} onChange={handleChange}/>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Quantity *</label>
                    <input name="quantity" required type="number" min="1" placeholder="e.g. 200" value={form.quantity} onChange={handleChange}/>
                  </div>
                  <div className="mp-field">
                    <label>Unit *</label>
                    <input name="unit" required placeholder="e.g. litres, packets, units" value={form.unit} onChange={handleChange}/>
                  </div>
                </div>
                <div className="mp-form-section">Location</div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Location *</label>
                    <input name="location" required placeholder="e.g. Andheri East, Mumbai" value={form.location} onChange={handleChange}/>
                  </div>
                  <div className="mp-field">
                    <label>State *</label>
                    <select name="state" value={form.state} onChange={handleChange}>
                      <option value="">Select State</option>
                      {STATES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mp-form-row">
                  <div className="mp-field">
                    <label>Disaster Type</label>
                    <select name="disaster" value={form.disaster} onChange={handleChange}>
                      <option value="">Select Type</option>
                      <option>Flood</option><option>Cyclone</option><option>Earthquake</option>
                      <option>Landslide</option><option>Heatwave</option><option>Other</option>
                    </select>
                  </div>
                  <div className="mp-field">
                    <label>Contact *</label>
                    <input name="contact" required type="tel" placeholder="+91 XXXXX XXXXX" value={form.contact} onChange={handleChange}/>
                  </div>
                </div>
                <div className="mp-form-actions">
                  <button type="button" className="mp-btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="mp-btn-submit"><Send size={16}/> Submit Listing</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplyMatchingHub;
