import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAdminComplaints } from '../context/AdminComplaintsContext.jsx';

const BackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NoImageIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="8.5" cy="9.5" r="1.7" stroke="currentColor" strokeWidth="1.7" />
    <path d="m4 17 5-5 3.5 3.5L16 12l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const STATUS_OPTIONS = ['Pending', 'Processing', 'Failed', 'Success'];

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ComplaintDetail() {
  const { id } = useParams();
  const { getComplaint, updateStatus, complaints, loading, error } = useAdminComplaints();

  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loadError, setLoadError] = useState('');

  const complaint = getComplaint(id);

  useEffect(() => {
    if (complaint) setStatus(complaint.status);
  }, [complaint]);

  const handleSave = async () => {
    if (!complaint || saving) return;
    setSaving(true);
    setLoadError('');

    try {
      await updateStatus(complaint, status);
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } catch (err) {
      console.warn(err);
      setLoadError(
        err && err.code === 'permission-denied'
          ? 'Status update failed — Firestore rules me admin ko update access dena hoga.'
          : 'Status update failed — please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  /* abhi data load ho raha ho */
  if (!complaint) {
    return (
      <>
        <Link to="/" className="back-link"><BackIcon /> Back to All Complaints</Link>
        <div className="detail-card">
          <div className="detail-card-body" style={{ padding: '30px 20px' }}>
            <p style={{ fontSize: 14.5, color: '#66786c' }}>
              {loading ? 'Loading complaint…' : error ? error : 'Complaint not found.'}
            </p>
          </div>
        </div>
      </>
    );
  }

  const isAccount = complaint.type === 'Account';

  return (
    <>
      <Link to="/" className="back-link"><BackIcon /> Back to All Complaints</Link>

      <div className="detail-grid">
        {/* left */}
        <div className="detail-card">
          <div className="detail-card-head">
            <span className="detail-ticket">#{complaint.id}</span>
            <span className={'status-pill status-' + String(complaint.status).toLowerCase()}>
              {complaint.status}
            </span>
          </div>

          <div className="detail-card-body">
            <div className="detail-row">
              <span className="d-label">User Name</span>
              <span className="d-value">{complaint.name || '-'}</span>
            </div>
            <div className="detail-row">
              <span className="d-label">Mobile Number</span>
              <span className="d-value">{complaint.mobile || '-'}</span>
            </div>
            {complaint.password && (
              <div className="detail-row">
                <span className="d-label">Password</span>
                <span className="d-value">{complaint.password}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="d-label">Email ID</span>
              <span className="d-value">{complaint.email || '-'}</span>
            </div>
            <div className="detail-row">
              <span className="d-label">Problem Type</span>
              <span className="d-value">{complaint.type} Problem</span>
            </div>

            {!isAccount && complaint.amount && (
              <div className="detail-row">
                <span className="d-label">Amount</span>
                <span className="d-value amount">₹ {complaint.amount}</span>
              </div>
            )}

            <div className="detail-row">
              <span className="d-label">Date</span>
              <span className="d-value">{formatDate(complaint.date)}</span>
            </div>

            {complaint.message && (
              <div className="detail-row">
                <span className="d-label">Problem</span>
                <span className="d-value">
                  <span className="detail-message" style={{ display: 'block', textAlign: 'left', fontWeight: 600 }}>
                    {complaint.message}
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* right */}
        <div>
          <div className="detail-card" style={{ marginBottom: 20 }}>
            <div className="detail-card-head">
              <span className="detail-ticket">Uploaded Image</span>
            </div>
            <div className="detail-card-body">
              {complaint.image ? (
                <div className="detail-image">
                  <img src={complaint.image} alt="Complaint" />
                </div>
              ) : (
                <div className="detail-image-placeholder">
                  <NoImageIcon />
                  No image uploaded
                </div>
              )}
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-card-head">
              <span className="detail-ticket">Update Status</span>
            </div>
            <div className="detail-card-body">
              <select
                className="status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <button
                type="button"
                className={'btn-save' + (saved ? ' saved' : '')}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : saved ? 'Status Saved ✓' : 'Save Status'}
              </button>

              {loadError && (
                <p style={{ fontSize: 12.5, color: '#c0392b', marginTop: 8 }}>{loadError}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
