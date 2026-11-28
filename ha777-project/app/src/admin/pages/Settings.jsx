import { useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';

function Toggle({ defaultChecked = false }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <label className="switch">
      <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} />
      <span className="slider" />
    </label>
  );
}

export default function Settings() {
  const { user } = useAdminAuth();
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <>
      <div className="settings-grid">
        <div className="settings-card">
          <h2>Admin Profile</h2>

          <div className="s-field">
            <label htmlFor="adminName">Admin Name</label>
            <input type="text" id="adminName" defaultValue={user?.name || 'Admin'} />
          </div>
          <div className="s-field">
            <label htmlFor="adminEmail">Email ID</label>
            <input type="email" id="adminEmail" defaultValue={user?.email || 'admin@ha777.com'} readOnly />
          </div>
          <div className="s-field">
            <label htmlFor="adminMobile">Mobile Number</label>
            <input type="text" id="adminMobile" defaultValue="9876500000" />
          </div>
        </div>

        <div className="settings-card">
          <h2>Portal Settings</h2>

          <div className="s-field">
            <label htmlFor="portalName">Portal Name</label>
            <input type="text" id="portalName" defaultValue="HA777 Support Portal" />
          </div>
          <div className="s-field">
            <label htmlFor="supportEmail">Support Email</label>
            <input type="email" id="supportEmail" defaultValue="support@ha777.com" />
          </div>
          <div className="s-field">
            <label htmlFor="responseTime">Response Time (hours)</label>
            <input type="number" id="responseTime" defaultValue="24" min="1" />
          </div>
        </div>

        <div className="settings-card">
          <h2>Notifications</h2>
          <div className="toggle-row">
            <span>New complaint alert</span>
            <Toggle defaultChecked />
          </div>
          <div className="toggle-row">
            <span>Status update alert</span>
            <Toggle defaultChecked />
          </div>
          <div className="toggle-row">
            <span>Daily summary email</span>
            <Toggle />
          </div>
        </div>

        <div className="settings-card">
          <h2>Complaint Options</h2>

          <div className="s-field">
            <label htmlFor="maxAmount">Maximum Complaint Amount (₹)</label>
            <input type="number" id="maxAmount" defaultValue="100000" min="0" />
          </div>
          <div className="toggle-row">
            <span>Allow image upload</span>
            <Toggle defaultChecked />
          </div>
          <div className="toggle-row">
            <span>Maintenance mode</span>
            <Toggle />
          </div>
        </div>
      </div>

      <button
        type="button"
        className={'btn-save' + (saved ? ' saved' : '')}
        onClick={handleSave}
        style={{ maxWidth: 220 }}
      >
        {saved ? 'Settings Saved ✓' : 'Save Settings'}
      </button>
    </>
  );
}
