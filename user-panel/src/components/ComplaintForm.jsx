import { useEffect, useRef, useState } from 'react';
import { useComplaints } from '../context/ComplaintsContext.jsx';
import { UploadIcon, DoneIcon, ChevronIcon, CheckCircle } from './Icons.jsx';

const PROBLEM_OPTIONS = ['Pending', 'Processing', 'Failed', 'Success'];

export default function ComplaintForm({
  type,
  title,
  amountLabel,
  amountError,
  uploadLabel,
  uploadText,
  modalText,
  showAmount = true,
  showStatus = true,
  showMessage = false,
}) {
  const { addComplaint } = useComplaints();

  const [form, setForm] = useState({ userName: '', mobile: '', password: '', email: '', amount: '', problem: '', message: '' });
  const [errors, setErrors] = useState({});
  const [imageData, setImageData] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [savedLocally, setSavedLocally] = useState(false);

  const fileRef = useRef(null);
  const modalTimer = useRef(null);

  useEffect(() => () => clearTimeout(modalTimer.current), []);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: false }));
  };

  const handleImage = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type || !file.type.startsWith('image/')) {
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setImageData(ev.target.result);
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  // Submit button sirf tab enable hoga jab saare required fields poore hon
  const formComplete =
    form.userName.trim() !== '' &&
    /^[0-9+\s-]{7,15}$/.test(form.mobile.trim()) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()) &&
    (!showAmount || Number(form.amount) > 0) &&
    (!showStatus || form.problem !== '') &&
    (!showMessage || form.message.trim() !== '');

  const validate = () => {
    const next = {};

    if (!form.userName.trim()) next.userName = true;
    if (!/^[0-9+\s-]{7,15}$/.test(form.mobile.trim())) next.mobile = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = true;
    if (showAmount && !(Number(form.amount) > 0)) next.amount = true;
    if (showStatus && !form.problem) next.problem = true;
    if (showMessage && !form.message.trim()) next.message = true;

    setErrors(next);

    const firstKey = Object.keys(next)[0];
    if (firstKey) {
      document.getElementById('field-' + firstKey)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading) return;
    if (!validate()) return;

    setLoading(true);

    // 3 second loading animation
    setTimeout(async () => {
      const result = await addComplaint({
        type,
        name: form.userName.trim(),
        mobile: form.mobile.trim(),
        password: form.password.trim(),
        email: form.email.trim(),
        amount: showAmount ? form.amount.trim() : '',
        status: showStatus ? form.problem : 'Pending',
        message: showMessage ? form.message.trim() : '',
        image: imageData,
      });

      setSavedLocally(result && result.savedTo === 'local');

      setLoading(false);
      setShowModal(true);

      // popup 2 second me auto close
      modalTimer.current = setTimeout(() => {
        setShowModal(false);
        setForm({ userName: '', mobile: '', password: '', email: '', amount: '', problem: '', message: '' });
        setImageData('');
        setFileName('');
        if (fileRef.current) fileRef.current.value = '';
      }, 2000);
    }, 3000);
  };

  return (
    <section className="form-section">
      <div className="container">
        <div className="form-card">
          <div className="form-head">
            <h1 className="form-title">{title}</h1>
          </div>

          <form className="support-form" onSubmit={handleSubmit} noValidate>
            <div className={'field' + (errors.userName ? ' has-error' : '')} id="field-userName">
              <label htmlFor="userName">User Name <span className="req">*</span></label>
              <input
                type="text" id="userName" placeholder="Enter your user name"
                value={form.userName} onChange={(e) => setField('userName', e.target.value)}
              />
              <small className="error-msg">Please enter your user name</small>
            </div>

            <div className={'field' + (errors.mobile ? ' has-error' : '')} id="field-mobile">
              <label htmlFor="mobile">Mobile Number <span className="req">*</span></label>
              <input
                type="tel" id="mobile" placeholder="Enter your mobile number"
                inputMode="numeric" maxLength={15}
                value={form.mobile} onChange={(e) => setField('mobile', e.target.value)}
              />
              <small className="error-msg">Please enter a valid mobile number</small>
            </div>

            {/* Password — kuch bhi type kar sakte hain (optional) */}
            <div className="field field-full" id="field-password">
              <label htmlFor="password">Password</label>
              <input
                type="text"
                id="password"
                name="password"
                placeholder="Enter your password"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
              />
            </div>

            <div className={'field' + (showAmount ? '' : ' field-full') + (errors.email ? ' has-error' : '')} id="field-email">
              <label htmlFor="email">Email ID <span className="req">*</span></label>
              <input
                type="email" id="email" placeholder="Enter your email id"
                value={form.email} onChange={(e) => setField('email', e.target.value)}
              />
              <small className="error-msg">Please enter a valid email id</small>
            </div>

            {showAmount && (
              <div className={'field' + (errors.amount ? ' has-error' : '')} id="field-amount">
                <label htmlFor="amount">{amountLabel} <span className="req">*</span></label>
                <input
                  type="number" id="amount" placeholder={amountLabel}
                  min="1" step="0.01" inputMode="decimal"
                  value={form.amount} onChange={(e) => setField('amount', e.target.value)}
                />
                <small className="error-msg">{amountError}</small>
              </div>
            )}

            {showStatus && (
              <div className={'field' + (showAmount ? '' : ' field-full') + (errors.problem ? ' has-error' : '')} id="field-problem">
                <label htmlFor="problem">Select Problem <span className="req">*</span></label>
                <div className="select-wrap">
                  <select id="problem" value={form.problem} onChange={(e) => setField('problem', e.target.value)}>
                    <option value="" disabled>Select problem status</option>
                    {PROBLEM_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <ChevronIcon />
                </div>
                <small className="error-msg">Please select a problem</small>
              </div>
            )}

            {showMessage && (
              <div className={'field field-full' + (errors.message ? ' has-error' : '')} id="field-message">
                <label htmlFor="message">Write Problem <span className="req">*</span></label>
                <textarea
                  id="message" rows={5} placeholder="Write your problem here..."
                  value={form.message} onChange={(e) => setField('message', e.target.value)}
                />
                <small className="error-msg">Please write your problem</small>
              </div>
            )}

            <div className="field field-full">
              <label htmlFor="image">{uploadLabel}</label>

              <label className={'upload-box' + (imageData ? ' uploaded' : '')} htmlFor="image">
                <input type="file" id="image" accept="image/*" hidden ref={fileRef} onChange={handleImage} />
                <span className="upload-icon">
                  <UploadIcon />
                  <DoneIcon />
                </span>
                <span className="upload-text">{imageData ? fileName : uploadText}</span>
                <span className="upload-hint">
                  {imageData ? 'Image uploaded successfully' : 'No image selected'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              className={'btn-submit' + (loading ? ' loading' : '') + (formComplete ? '' : ' locked')}
              disabled={loading || !formComplete}
              title={formComplete ? '' : 'Please fill in all required fields'}
            >
              <span className="btn-spinner" />
              <span className="btn-label">{loading ? 'Submitting...' : 'Submit'}</span>
            </button>
          </form>
        </div>
      </div>

      <div className={'modal-overlay' + (showModal ? ' show' : '')} aria-hidden={!showModal}>
        <div className="modal-box" role="dialog" aria-labelledby="modalTitle">
          <div className="modal-check"><CheckCircle /></div>
          <h2 className="modal-title" id="modalTitle">Complaint Submitted Successfully</h2>
          <p className="modal-text">
            {savedLocally
              ? 'Complaint saved on this device only — server se connection nahi bana. Admin panel me nahi dikhegi.'
              : modalText}
          </p>
        </div>
      </div>
    </section>
  );
}
