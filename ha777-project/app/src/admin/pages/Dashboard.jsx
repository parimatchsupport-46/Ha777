import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminComplaints } from '../context/AdminComplaintsContext.jsx';

const TotalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M14.5 3v5.5H20" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
  </svg>
);

const TodayIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.9" />
    <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

const ViewIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.9" />
  </svg>
);

function isToday(iso) {
  const d = new Date(iso);
  const n = new Date();
  return (
    d.getFullYear() === n.getFullYear() &&
    d.getMonth() === n.getMonth() &&
    d.getDate() === n.getDate()
  );
}

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function Dashboard() {
  const { complaints, source } = useAdminComplaints();
  const [filter, setFilter] = useState('');

  const todayCount = useMemo(
    () => complaints.filter((c) => isToday(c.date)).length,
    [complaints]
  );

  const rows = useMemo(
    () => complaints.filter((c) => !filter || c.type === filter),
    [complaints, filter]
  );

  return (
    <>
      {/* stats */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total"><TotalIcon /></div>
          <div>
            <p className="stat-label">Total Complaints</p>
            <p className="stat-value">{complaints.length}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon today"><TodayIcon /></div>
          <div>
            <p className="stat-label">Today Complaints</p>
            <p className="stat-value">{todayCount}</p>
          </div>
        </div>
      </section>

      {/* all complaints */}
      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">All Complaints</h2>

          <div className="filter-wrap">
            <select
              className="filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="Deposit">Deposit</option>
              <option value="Withdrawal">Withdrawal</option>
              <option value="Account">Account</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="complaint-table">
            <thead>
              <tr>
                <th>User Name</th>
                <th>Date</th>
                <th>Problem</th>
                <th className="col-action">Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="user-cell">
                      <span className="avatar">{(c.name || '?').charAt(0).toUpperCase()}</span>
                      <span className="user-name">{c.name}</span>
                    </div>
                  </td>
                  <td className="date-cell">{formatDate(c.date)}</td>
                  <td>
                    <span className={'type-badge type-' + String(c.type).toLowerCase()}>
                      {c.type}
                    </span>
                  </td>
                  <td className="col-action">
                    <Link className="btn-view" to={'/complaint/' + encodeURIComponent(c.id)}>
                      <ViewIcon />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="table-empty" style={{ display: 'block' }}>
              <p>No complaints found.</p>
            </div>
          )}
        </div>

        {source === 'demo' && (
          <div className="demo-note">
            Demo data dikh raha hai — Firestore rules publish karke / login karke real data aayega.
          </div>
        )}
      </section>
    </>
  );
}
