/* =========================================================
   HA777 Admin — Dashboard  |  admin.js
   ========================================================= */

import { requireAuth, logoutAdmin } from './auth.js';
import { subscribeComplaints } from './data.js';

document.addEventListener('DOMContentLoaded', function () {

  document.body.classList.add('auth-pending');

  requireAuth(function (session) {
    document.body.classList.remove('auth-pending');
    initDashboard(session);
  });
});

function initDashboard(session) {

  var userEl = document.getElementById('adminUser');
  if (userEl && session && session.email) {
    userEl.textContent = session.email;
  }

  var tableBody  = document.getElementById('tableBody');
  var tableEmpty = document.getElementById('tableEmpty');
  var totalCount = document.getElementById('totalCount');
  var todayCount = document.getElementById('todayCount');
  var filterType = document.getElementById('filterType');

  var data = [];
  var unsub = null;

  /* ---------------- helpers ---------------- */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isToday(iso) {
    var d = new Date(iso);
    var n = new Date();
    return d.getFullYear() === n.getFullYear() &&
           d.getMonth() === n.getMonth() &&
           d.getDate() === n.getDate();
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function statusClass(s) {
    return 'status-' + String(s || '').toLowerCase();
  }

  /* ---------------- stats ---------------- */
  function renderStats() {
    if (totalCount) totalCount.textContent = data.length;
    if (todayCount) {
      todayCount.textContent = data.filter(function (c) { return isToday(c.date); }).length;
    }
  }
  renderStats();

  /* ---------------- table ---------------- */
  function render() {
    var type = filterType ? filterType.value : '';
    var rows = data.filter(function (c) { return !type || c.type === type; });

    if (!rows.length) {
      tableBody.innerHTML = '';
      if (tableEmpty) tableEmpty.style.display = 'block';
      return;
    }

    if (tableEmpty) tableEmpty.style.display = 'none';

    tableBody.innerHTML = rows.map(function (c) {
      var problem = c.type === 'Account' && c.message ? c.message : c.type + ' Problem';

      return '' +
        '<tr>' +
          '<td>' +
            '<div class="user-cell">' +
              '<span class="avatar">' + esc(c.name.charAt(0).toUpperCase()) + '</span>' +
              '<span class="user-name">' + esc(c.name) + '</span>' +
            '</div>' +
          '</td>' +
          '<td class="date-cell">' + formatDate(c.date) + '</td>' +
          '<td>' +
            '<span class="type-badge type-' + esc(c.type.toLowerCase()) + '">' + esc(c.type) + '</span>' +
          '</td>' +
          '<td class="col-action">' +
            '<a class="btn-view" href="complaint-detail.html?id=' + encodeURIComponent(c.id) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
                '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>' +
                '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.9"/>' +
              '</svg>' +
              'View' +
            '</a>' +
          '</td>' +
        '</tr>';
    }).join('');
  }

  if (filterType) filterType.addEventListener('change', render);

  /* live data from Firestore (fallback: demo data) */
  unsub = subscribeComplaints(function (list) {
    data = list;
    renderStats();
    render();
  });

  window.addEventListener('beforeunload', function () {
    if (typeof unsub === 'function') unsub();
  });

  bindLogout();

}


/* ---------------- Logout ---------------- */
function bindLogout() {
  var btn = document.getElementById('logoutBtn');
  if (!btn) return;
  btn.addEventListener('click', function () {
    if (confirm('Logout from admin panel?')) logoutAdmin();
  });
}
