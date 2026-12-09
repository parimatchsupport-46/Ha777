import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';
import { db, isFirebaseConfigured } from '../firebase.js';

/* Portal ke Live Chat card ka redirect URL — Firestore settings/liveChat me save hota hai */
function LiveChatSetting() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    let alive = true;

    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      setMsg({ type: 'err', text: 'Firebase configured nahi hai — .env check karein.' });
      return;
    }

    getDoc(doc(db, 'settings', 'liveChat'))
      .then((snap) => {
        if (alive && snap.exists()) setUrl(snap.data().url || '');
      })
      .catch((err) => {
        if (alive) setMsg({ type: 'err', text: 'Load failed: ' + (err.code || err.message) });
      })
      .finally(() => { if (alive) setLoading(false); });

    return () => { alive = false; };
  }, []);

  const save = async () => {
    if (saving) return;
    setMsg({ type: '', text: '' });

    const trimmed = url.trim();
    const finalUrl = !trimmed
      ? ''
      : /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed;

    if (finalUrl && !/^https?:\/\/[^\s]+\.[^\s]+/i.test(finalUrl)) {
      setMsg({ type: 'err', text: 'Please enter a valid URL (e.g. https://chat.example.com).' });
      return;
    }

    setSaving(true);
    try {
      await setDoc(
        doc(db, 'settings', 'liveChat'),
        { url: finalUrl, updatedAt: serverTimestamp() },
        { merge: true }
      );
      setUrl(finalUrl);
      setMsg({
        type: 'ok',
        text: finalUrl
          ? 'Live Chat URL saved — user panel me turant apply ho gaya.'
          : 'Live Chat URL removed — user panel me "Not Available" dikhega.',
      });
    } catch (err) {
      setMsg({ type: 'err', text: 'Save failed: ' + (err.code || err.message) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="settings-card">
      <h2>Live Chat</h2>

      <div className="s-field">
        <label htmlFor="liveChatUrl">Live Chat URL</label>
        <input
          type="text"
          id="liveChatUrl"
          placeholder="https://chat.ha777.com"
          value={loading ? '' : url}
          onChange={(e) => { setUrl(e.target.value); setMsg({ type: '', text: '' }); }}
          disabled={loading}
          spellCheck={false}
          autoComplete="off"
        />
        <small className="s-hint">
          User panel ke "Live Chat" card pe tap karne par user isi URL par redirect hoga.
          Khaali chhodne par user ko "Live Chat Not Available" dikhega.
        </small>
      </div>

      <button
        type="button"
        className={'btn-save' + (saving ? ' saving' : '')}
        onClick={save}
        disabled={loading || saving}
        style={{ maxWidth: 220, marginTop: 4 }}
      >
        {saving ? 'Saving…' : loading ? 'Loading…' : 'Save Live Chat URL'}
      </button>

      {msg.text && <p className={'s-msg ' + msg.type}>{msg.text}</p>}
    </div>
  );
}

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
        <LiveChatSetting />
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
