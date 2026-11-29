import { useMemo, useState } from 'react';
import { useAdminComplaints } from '../context/AdminComplaintsContext.jsx';

const ArchiveIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="4" width="18" height="4.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
    <path d="M4.8 8.5V19a1.8 1.8 0 0 0 1.8 1.8h10.8a1.8 1.8 0 0 0 1.8-1.8V8.5" stroke="currentColor" strokeWidth="1.9" />
    <path d="M9.5 12.5h5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

const RestoreIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 12a8 8 0 1 0 2.6-5.9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M4 4v4.5h4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 7h16M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M6.5 7l.9 12.2A1.8 1.8 0 0 0 9.2 21h5.6a1.8 1.8 0 0 0 1.8-1.8L17.5 7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M10.5 11v6M13.5 11v6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

function formatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function Archive() {
  const { archive, archiveLoading, restoreComplaint, deleteArchived } = useAdminComplaints();

  const [filter, setFilter] = useState('');
  const [pending, setPending] = useState(null);       // { kind: 'delete'|'restore', item }
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const rows = useMemo(
    () => archive.filter((c) => !filter || c.type === filter),
    [archive, filter]
  );

  const runAction = async () => {
    if (!pending || busy) return;
    setBusy(true);
    setMsg('');

    try {
      if (pending.kind === 'delete') {
        await deleteArchived(pending.item);
      } else {
        await restoreComplaint(pending.item);
      }
      setPending(null);
    } catch (err) {
      console.warn(err);
      setMsg(
        err && err.code === 'permission-denied'
          ? 'Action failed — Firestore rules me allow karna hoga.'
          : 'Action failed — please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="archive-note">
        <ArchiveIcon />
        Deleted complaints yahan backup ke roop me save rehti hain. Restore karke wapas le sakte ho.
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">
            Archived Complaints
            {archive.length > 0 && <span className="archived-badge" style={{ marginLeft: 10 }}>{archive.length}</span>}
          </h2>

          <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All Types</option>
            <option value="Deposit">Deposit</option>
            <option value="Withdrawal">Withdrawal</option>
            <option value="Account">Account</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="table-wrap">
          <table className="complaint-table">
            <thead>
              <tr>
                <th>User Name</th>
                <th>Deleted On</th>
                <th>Problem</th>
                <th className="col-action">Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((c) => (
                <tr key={c.docId || c.id}>
                  <td>
                    <div className="user-cell">
                      <span className="avatar">{(c.name || '?').charAt(0).toUpperCase()}</span>
                      <div>
                        <div className="user-name">{c.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>#{c.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="date-cell">{formatDate(c.archivedAt || c.date)}</td>
                  <td>
                    <span className={'type-badge type-' + String(c.type).toLowerCase()}>{c.type}</span>
                  </td>
                  <td className="col-action">
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn-restore"
                        onClick={() => { setMsg(''); setPending({ kind: 'restore', item: c }); }}
                      >
                        <RestoreIcon />
                        Restore
                      </button>

                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => { setMsg(''); setPending({ kind: 'delete', item: c }); }}
                      >
                        <TrashIcon />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="table-empty" style={{ display: 'block' }}>
              <p>{archiveLoading ? 'Loading archive…' : 'Archive empty hai — koi deleted complaint nahi.'}</p>
            </div>
          )}
        </div>
      </section>

      {pending && (
        <div className="confirm-overlay" onClick={() => !busy && setPending(null)}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
            <div
              className="confirm-icon"
              style={
                pending.kind === 'restore'
                  ? { color: 'var(--green)', background: 'var(--green-light)' }
                  : undefined
              }
            >
              {pending.kind === 'restore' ? <RestoreIcon /> : <TrashIcon />}
            </div>

            <h3 className="confirm-title">
              {pending.kind === 'restore' ? 'Restore this complaint?' : 'Permanently delete?'}
            </h3>

            <p className="confirm-text">
              <strong>#{pending.item.id}</strong> — {pending.item.name}<br />
              {pending.kind === 'restore'
                ? 'Complaint wapas All Complaints me chali jayegi aur archive se hat jayegi.'
                : 'Ye complaint archive se hamesha ke liye delete ho jayegi. Wapas nahi aayegi.'}
            </p>

            {msg && <p style={{ fontSize: 12.5, color: 'var(--red)', marginBottom: 12 }}>{msg}</p>}

            <div className="confirm-actions">
              <button type="button" className="btn-cancel" onClick={() => setPending(null)} disabled={busy}>
                Cancel
              </button>

              {pending.kind === 'restore' ? (
                <button
                  type="button"
                  className="btn-confirm-delete"
                  style={{ background: 'var(--green)', boxShadow: '0 6px 14px rgba(18,138,43,.28)' }}
                  onClick={runAction}
                  disabled={busy}
                >
                  {busy ? 'Restoring...' : 'Restore'}
                </button>
              ) : (
                <button type="button" className="btn-confirm-delete" onClick={runAction} disabled={busy}>
                  {busy ? 'Deleting...' : 'Delete Forever'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
