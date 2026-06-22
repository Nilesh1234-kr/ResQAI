import { useState, useEffect } from 'react';
import { AlertCircle, PhoneCall, X } from 'lucide-react';

const SOSModal = ({ isOpen, onClose }) => {
  const [countdown, setCountdown] = useState(3);
  const [status, setStatus] = useState('warning'); // 'warning' | 'active'

  useEffect(() => {
    let timer;
    if (isOpen && status === 'warning') {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setStatus('active');
            // Trigger backend alert logic here
            triggerSOSAlert();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, status]);

  const handleCancel = () => {
    setCountdown(3);
    setStatus('warning');
    onClose();
  };

  const triggerSOSAlert = async () => {
    console.log("SOS TRIGGERED! Sending GPS to backend...");
    try {
      // Simulate sending to backend
      const res = await fetch('http://localhost:8000/invoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: "SOS TRIGGERED: I need immediate emergency rescue. My location is Lat: 22.5937, Lng: 78.9629." })
      });
      console.log(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className={`modal-content ${status === 'active' ? 'sos-active' : ''}`}>
        <button className="close-btn" onClick={handleCancel}><X size={24} /></button>
        
        {status === 'warning' ? (
          <div className="sos-warning">
            <AlertCircle size={64} className="pulse-icon text-danger" />
            <h2>SOS Alert Initiated</h2>
            <p>Broadcasting emergency distress signal to National Command Center in:</p>
            <div className="countdown">{countdown}</div>
            <button className="btn-cancel" onClick={handleCancel}>CANCEL ALARM</button>
          </div>
        ) : (
          <div className="sos-active-view">
            <AlertCircle size={64} color="#fff" />
            <h2>DISTRESS SIGNAL SENT</h2>
            <p>Your coordinates have been transmitted. Help is on the way.</p>
            
            <div className="emergency-numbers">
              <h3>National Emergency Helplines (India)</h3>
              <a href="tel:112" className="call-btn"><PhoneCall size={18} /> 112 - National Emergency</a>
              <a href="tel:108" className="call-btn"><PhoneCall size={18} /> 108 - Ambulance</a>
              <a href="tel:100" className="call-btn"><PhoneCall size={18} /> 100 - Police</a>
              <a href="tel:101" className="call-btn"><PhoneCall size={18} /> 101 - Fire</a>
            </div>
            
            <p className="small-text mt-4">Stay calm and keep your phone's GPS enabled.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SOSModal;
