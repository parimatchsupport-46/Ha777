import { useComplaints } from '../context/ComplaintsContext.jsx';
import { EmptyDocIcon } from '../components/Icons.jsx';

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const statusClass = (status) => 'status-pill status-' + String(status || '').toLowerCase();

export default function AllComplaints() {
  const { complaints, clearAll } = useComplaints();

  const handleClear = () => {
    if (window.confirm('Are you sure you want to delete all complaints?')) clearAll();
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="complaints-head">
          <h1 className="page-title">All Complaints</h1>

          {complaints.length > 0 && (
            <button type="button" className="btn-clear" onClick={handleClear}>
              Clear All
            </button>
          )}
        </div>

        {complaints.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <EmptyDocIcon />
            </div>
            <h2>No complaints yet</h2>
            <p>Submitted complaints will appear here.</p>
          </div>
        ) : (
          <div className="complaints-list">
            {complaints.map((c) => (
              <article className="complaint-card" key={c.id}>
                <div className="complaint-top">
                  <div className="complaint-id">
                    <span className="cid">#{c.id}</span>
                    <span className="ctype">{c.type} Complaint</span>
                  </div>
                  <span className={statusClass(c.status)}>{c.status}</span>
                </div>

                <div className="complaint-body">
                  <div className="complaint-details">
                    <div className="detail-row">
                      <span>User Name</span>
                      <strong>{c.name}</strong>
                    </div>
                    <div className="detail-row">
                      <span>Mobile Number</span>
                      <strong>{c.mobile}</strong>
                    </div>
                    <div className="detail-row">
                      <span>Email ID</span>
                      <strong>{c.email}</strong>
                    </div>

                    {c.type === 'Account' ? (
                      c.message && (
                        <div className="detail-row detail-row-full">
                          <span>Problem</span>
                          <strong>{c.message}</strong>
                        </div>
                      )
                    ) : (
                      <div className="detail-row">
                        <span>{c.type} Amount</span>
                        <strong className="amount">₹ {c.amount}</strong>
                      </div>
                    )}

                    <div className="detail-row">
                      <span>Problem Status</span>
                      <strong>{c.status}</strong>
                    </div>
                    <div className="detail-row">
                      <span>Date</span>
                      <strong>{formatDate(c.date)}</strong>
                    </div>
                  </div>

                  {c.image && (
                    <div className="complaint-image">
                      <img src={c.image} alt="Complaint" />
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
