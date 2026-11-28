/* =========================================================
   HA777 Admin — Complaint Detail  |  complaint-detail.js
   ========================================================= */

import { requireAuth } from './auth.js';
import { fetchComplaint, updateComplaintStatus } from './data.js';

document.addEventListener('DOMContentLoaded', function () {

  document.body.classList.add('auth-pending');
  requireAuth(function (session) {
    document.body.classList.remove('auth-pending');
    initDetail(session);
  });
});

async function initDetail(session) {

  var userEl = document.getElementById("adminUser");
  if (userEl && session && session.email) userEl.textContent = session.email;


  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');

  var complaint = await fetchComplaint(id);

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function statusClass(s) { return 'status-' + String(s || '').toLowerCase(); }

  if (!complaint) {
    document.getElementById('detailGrid').innerHTML =
      '<div class="detail-card"><div class="detail-card-body" style="padding:30px 20px;">' +
      '<p style="font-size:14.5px;color:#66786c;">Complaint not found.</p></div></div>';
    return;
  }

  /* ---------------- fill fields ---------------- */
  document.getElementById('dTicket').textContent = '#' + complaint.id;
  document.getElementById('dName').textContent = complaint.name || '-';
  document.getElementById('dMobile').textContent = complaint.mobile || '-';
  document.getElementById('dEmail').textContent = complaint.email || '-';
  document.getElementById('dType').textContent = complaint.type + ' Problem';
  document.getElementById('dDate').textContent = formatDate(complaint.date);

  var pill = document.getElementById('dStatusPill');
  pill.textContent = complaint.status;
  pill.className = 'status-pill ' + statusClass(complaint.status);

  // amount row (sirf deposit/withdrawal ke liye)
  var amountRow = document.getElementById('dAmountRow');
  if (complaint.type === 'Account' || !complaint.amount) {
    amountRow.style.display = 'none';
  } else {
    document.getElementById('dAmount').textContent = '₹ ' + complaint.amount;
  }

  // message row (account ke liye)
  var messageRow = document.getElementById('dMessageRow');
  if (complaint.message) {
    document.getElementById('dMessage').innerHTML =
      '<span class="detail-message" style="display:block;text-align:left;font-weight:600;">' +
      esc(complaint.message) + '</span>';
  } else {
    messageRow.style.display = 'none';
  }

  // image
  var imgWrap = document.getElementById('dImageWrap');
  if (complaint.image) {
    imgWrap.innerHTML = '<div class="detail-image"><img src="' + complaint.image + '" alt="Complaint image" /></div>';
  } else {
    imgWrap.innerHTML = '<div class="detail-image-placeholder">' +
      '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" stroke-width="1.7"/>' +
      '<circle cx="8.5" cy="9.5" r="1.7" stroke="currentColor" stroke-width="1.7"/>' +
      '<path d="m4 17 5-5 3.5 3.5L16 12l4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>No image uploaded</div>';
  }

  /* ---------------- status update ---------------- */
  var select = document.getElementById('dStatusSelect');
  var saveBtn = document.getElementById('saveStatusBtn');

  select.value = complaint.status;

  saveBtn.addEventListener('click', async function () {
    var newStatus = select.value;

    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
      await updateComplaintStatus(complaint, newStatus);

      pill.textContent = newStatus;
      pill.className = 'status-pill ' + statusClass(newStatus);

      saveBtn.textContent = 'Status Saved ✓';
      saveBtn.classList.add('saved');
    } catch (err) {
      console.warn('[HA777] Status update failed:', err);
      saveBtn.textContent = 'Update failed — retry';
    }

    setTimeout(function () {
      saveBtn.textContent = 'Save Status';
      saveBtn.classList.remove('saved');
      saveBtn.disabled = false;
    }, 1800);
  });

}
